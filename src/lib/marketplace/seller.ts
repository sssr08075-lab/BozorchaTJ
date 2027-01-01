import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export async function getMyStore() {
  if (!hasSupabasePublicEnv()) return null;

  try {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getClaims();
    const userId = authData?.claims?.sub;
    if (authError || typeof userId !== "string") return null;

    const { data, error } = await supabase
      .from("stores")
      .select("id,name,status,logo_url,public_slug")
      .eq("owner_id", userId)
      .maybeSingle();

    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function getMyStoreProducts(storeId: string) {
  if (!hasSupabasePublicEnv()) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("id,name,price,photo_url,category,created_at")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false });

    if (error) return [];
    return data ?? [];
  } catch {
    return [];
  }
}
