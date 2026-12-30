import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export type StaffRole = "owner" | "admin" | "moderator";
export type StaffMember = {
  user_id: string;
  email: string;
  role: StaffRole;
  active: boolean;
  created_at: string;
};
export type OwnerMetrics = {
  stores: number;
  pending_stores: number;
  approved_stores: number;
  products: number;
  orders: number;
  admins: number;
  moderators: number;
};

export async function getCurrentStaffRole(): Promise<StaffRole | null> {
  if (!hasSupabasePublicEnv()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("current_staff_role");
    if (error || (data !== "owner" && data !== "admin" && data !== "moderator")) return null;
    return data;
  } catch {
    return null;
  }
}

export async function isOwnerAdmin() {
  return (await getCurrentStaffRole()) === "owner";
}

export async function getOwnerDashboardMetrics(): Promise<OwnerMetrics | null> {
  if (!hasSupabasePublicEnv()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("get_owner_dashboard_metrics");
    if (error || !data || typeof data !== "object" || Array.isArray(data)) return null;
    return data as OwnerMetrics;
  } catch {
    return null;
  }
}

export async function getStaffMembers(): Promise<StaffMember[]> {
  if (!hasSupabasePublicEnv()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("list_staff_members");
    if (error) return [];
    return (data ?? []) as StaffMember[];
  } catch {
    return [];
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
