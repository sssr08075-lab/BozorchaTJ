import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export async function isOwnerAdmin() {
  if (!hasSupabasePublicEnv()) return false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("is_bozorcha_owner_admin");
    return !error && data === true;
  } catch {
    return false;
  }
}

export async function getPendingStores() {
  if (!(await isOwnerAdmin())) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("stores")
      .select("id,name,phone,address,logo_url,created_at")
      .eq("status", "pending")
      .order("created_at", { ascending: true });

    if (error) return [];
    return data ?? [];
  } catch {
    return [];
  }
}
