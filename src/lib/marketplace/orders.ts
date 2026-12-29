import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export async function getMyOrders() {
  if (!hasSupabasePublicEnv()) return null;

  try {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getClaims();
    const userId = authData?.claims?.sub;

    if (authError || typeof userId !== "string") return null;

    const { data, error } = await supabase
      .from("orders")
      .select("id,product_name,price,quantity,status,created_at,buyer_id,seller_id,shipping_address,buyer_phone")
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) return { orders: [], userId };
    return { orders: data ?? [], userId };
  } catch {
    return { orders: [], userId: "" };
  }
}
