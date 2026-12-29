import { notFound } from "next/navigation";
import { InnerPage } from "@/components/inner-page";
import { StaffDashboard } from "@/components/staff-dashboard";
import { createClient } from "@/lib/supabase/server";

type Metrics = { stores?: number; pending_stores?: number; approved_stores?: number; products?: number; orders?: number; admins?: number; moderators?: number };
type StaffMember = { user_id: string; email: string; role: "owner" | "admin" | "moderator"; active: boolean; created_at: string };
type AuditEvent = { id: number; actor_id: string | null; event_type: string; severity: string; target_user_id: string | null; summary: string; created_at: string };

export default async function DashboardPage() {
  const supabase = await createClient();
  const [{ data: role, error: roleError }, { data: claims }] = await Promise.all([
    supabase.rpc("current_staff_role"),
    supabase.auth.getClaims(),
  ]);
  if (roleError || (role !== "owner" && role !== "admin")) notFound();

  const [metricsResult, staffResult, auditResult] = await Promise.all([
    supabase.rpc("get_owner_dashboard_metrics"),
    supabase.rpc("list_staff_members"),
    supabase.rpc("list_staff_audit_events"),
  ]);

  const currentUserId = typeof claims?.claims?.sub === "string" ? claims.claims.sub : null;
  return (
    <InnerPage title="Панели идоракунӣ" description="Назорати амният, ҳайати кормандон ва фаъолияти BOZORCHA TJ." active="/profile">
      <StaffDashboard
        role={role}
        metrics={(metricsResult.data ?? null) as Metrics | null}
        staff={(staffResult.data ?? []) as StaffMember[]}
        audit={(auditResult.data ?? []) as AuditEvent[]}
        currentUserId={currentUserId}
      />
    </InnerPage>
  );
}
