CREATE OR REPLACE FUNCTION public.create_bozorcha_orders(
  p_items jsonb,
  p_shipping_address text,
  p_buyer_phone text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_buyer_id uuid := auth.uid();
  v_item record;
  v_product public.products%ROWTYPE;
  v_order_id uuid;
  v_created jsonb := '[]'::jsonb;
  v_count integer;
BEGIN
  IF v_buyer_id IS NULL THEN
    RAISE EXCEPTION 'authentication_required';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN
    RAISE EXCEPTION 'invalid_cart';
  END IF;

  v_count := jsonb_array_length(p_items);
  IF v_count < 1 OR v_count > 50 THEN
    RAISE EXCEPTION 'cart_item_limit';
  END IF;

  IF length(trim(COALESCE(p_shipping_address, ''))) < 5
     OR length(trim(p_shipping_address)) > 500 THEN
    RAISE EXCEPTION 'invalid_shipping_address';
  END IF;

  IF length(regexp_replace(COALESCE(p_buyer_phone, ''), '[^0-9+]', '', 'g')) < 7
     OR length(p_buyer_phone) > 30 THEN
    RAISE EXCEPTION 'invalid_buyer_phone';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(p_items) AS x(product_id uuid, quantity integer)
    WHERE x.product_id IS NULL OR x.quantity IS NULL OR x.quantity < 1 OR x.quantity > 99
  ) THEN
    RAISE EXCEPTION 'invalid_cart_item';
  END IF;

  IF (
    SELECT count(DISTINCT x.product_id)
    FROM jsonb_to_recordset(p_items) AS x(product_id uuid, quantity integer)
  ) <> v_count THEN
    RAISE EXCEPTION 'duplicate_cart_item';
  END IF;

  FOR v_item IN
    SELECT x.product_id, x.quantity
    FROM jsonb_to_recordset(p_items) AS x(product_id uuid, quantity integer)
  LOOP
    SELECT p.*
      INTO v_product
    FROM public.products p
    JOIN public.stores s ON s.id = p.store_id
    WHERE p.id = v_item.product_id
      AND s.status = 'approved'
    FOR SHARE OF p, s;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'product_unavailable:%', v_item.product_id;
    END IF;

    IF v_product.price IS NULL OR v_product.price <= 0 THEN
      RAISE EXCEPTION 'invalid_product_price:%', v_item.product_id;
    END IF;

    INSERT INTO public.orders (
      buyer_id, seller_id, store_id, product_id, product_name,
      price, quantity, status, shipping_address, buyer_phone, payment_method
    )
    SELECT
      v_buyer_id, s.owner_id, s.id::text, v_product.id::text, v_product.name,
      v_product.price, v_item.quantity, 'new',
      trim(p_shipping_address), trim(p_buyer_phone), 'cash_on_delivery'
    FROM public.stores s
    WHERE s.id = v_product.store_id
      AND s.status = 'approved'
    RETURNING id INTO v_order_id;

    v_created := v_created || jsonb_build_array(jsonb_build_object(
      'id', v_order_id,
      'product_id', v_product.id,
      'product_name', v_product.name,
      'quantity', v_item.quantity,
      'price', v_product.price
    ));
  END LOOP;

  RETURN jsonb_build_object('success', true, 'orders', v_created);
END;
$$;

CREATE OR REPLACE FUNCTION public.set_bozorcha_order_status(
  p_order_id uuid,
  p_status text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_order public.orders%ROWTYPE;
  v_is_admin boolean := COALESCE(public.is_admin(), false);
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'authentication_required';
  END IF;

  IF p_status NOT IN ('new', 'accepted', 'prepared', 'shipped', 'completed', 'cancelled') THEN
    RAISE EXCEPTION 'invalid_order_status';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'order_not_found';
  END IF;

  IF v_is_admin THEN
    NULL;
  ELSIF v_order.buyer_id = v_user_id THEN
    IF NOT (
      (v_order.status = 'new' AND p_status = 'cancelled')
      OR (v_order.status = 'shipped' AND p_status = 'completed')
    ) THEN
      RAISE EXCEPTION 'buyer_status_transition_not_allowed';
    END IF;
  ELSIF v_order.seller_id = v_user_id THEN
    IF NOT (
      (v_order.status = 'new' AND p_status IN ('accepted', 'cancelled'))
      OR (v_order.status = 'accepted' AND p_status = 'prepared')
      OR (v_order.status = 'prepared' AND p_status = 'shipped')
    ) THEN
      RAISE EXCEPTION 'seller_status_transition_not_allowed';
    END IF;
  ELSE
    RAISE EXCEPTION 'not_order_participant';
  END IF;

  UPDATE public.orders
  SET status = p_status
  WHERE id = p_order_id;

  RETURN jsonb_build_object('success', true, 'order_id', p_order_id, 'status', p_status);
END;
$$;

REVOKE ALL ON FUNCTION public.create_bozorcha_orders(jsonb, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_bozorcha_orders(jsonb, text, text) TO authenticated;

REVOKE ALL ON FUNCTION public.set_bozorcha_order_status(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_bozorcha_order_status(uuid, text) TO authenticated;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.orders FROM anon, authenticated;
