import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export type StaffRole = "owner" | "admin" | "moderator";

export async function getCurrentStaffRole(): Promise<StaffRole | null> {
  if (!hasSupabasePublicEnv()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("current_staff_role");
    if (error || data === null) return null;
    return data === "owner" || data === "admin" || data === "moderator" ? data : null;
  } catch {
    return null;
  }
}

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
  const role = await getCurrentStaffRole();
  if (role !== "owner" && role !== "admin") return [];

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
