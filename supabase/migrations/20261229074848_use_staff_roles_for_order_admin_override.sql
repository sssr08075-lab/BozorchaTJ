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
  v_staff_role text := public.current_staff_role();
  v_is_admin boolean := COALESCE(v_staff_role IN ('owner', 'admin'), false);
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
