"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type StaffRole = "owner" | "admin" | "moderator";
type StaffMember = { user_id: string; email: string; role: StaffRole; active: boolean; created_at: string };
type AuditEvent = { id: number; actor_id: string | null; event_type: string; severity: string; target_user_id: string | null; summary: string; created_at: string };
type Metrics = { stores?: number; pending_stores?: number; approved_stores?: number; products?: number; orders?: number; admins?: number; moderators?: number };

const roleLabels: Record<StaffRole, string> = { owner: "Owner", admin: "Admin", moderator: "Moderator" };
const severityLabels: Record<string, string> = { critical: "Муҳим", medium: "Миёна", low: "Оддӣ" };

export function StaffDashboard({
  role,
  metrics,
  staff,
  audit,
  currentUserId,
}: {
  role: "owner" | "admin";
  metrics: Metrics | null;
  staff: StaffMember[];
  audit: AuditEvent[];
  currentUserId: string | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "moderator">("moderator");
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function runStaffAction(targetEmail: string, targetRole: StaffRole, action: "assign" | "suspend" | "remove") {
    setBusy(targetEmail + action);
    setNotice("");
    setError("");
    try {
      const supabase = createClient();
      const result = role === "owner"
        ? await supabase.rpc("owner_manage_staff_by_email", {
            p_email: targetEmail,
            p_role: targetRole,
            p_action: action,
          })
        : await supabase.rpc("admin_manage_moderator_by_email", {
            p_email: targetEmail,
            p_action: action,
          });
      if (result.error) throw result.error;
      setNotice(action === "assign" ? "Дастрасӣ фаъол ё таъин карда шуд." : action === "suspend" ? "Дастрасӣ боздошта шуд." : "Корманд аз ҳайат хориҷ карда шуд.");
      if (action === "assign" && targetEmail === email) setEmail("");
      router.refresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      setError(message.includes("Maximum 3 active admins") ? "Ҳадди 3 Admin фаъол пур шудааст."
        : message.includes("Maximum 10 active moderators") ? "Ҳадди 10 Moderator фаъол пур шудааст."
        : message.includes("User account not found") ? "Ин почта дар BOZORCHA сабт нашудааст. Аввал корбар бояд аккаунт созад."
        : message.includes("Owner only") ? "Ин амал танҳо барои Owner иҷозат аст."
        : "Амалиёт иҷро нашуд. Ҳуқуқ ё суроғаи почтаро санҷед.");
    } finally {
      setBusy("");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError("Почтаи электронии дурустро ворид кунед.");
      return;
    }
    void runStaffAction(normalized, role === "owner" ? newRole : "moderator", "assign");
  }

  return (
    <div className="staff-dashboard">
      <div className="staff-dashboard__welcome">
        <div><span className="staff-eyebrow">BOZORCHA TJ · CONTROL CENTER</span><h2>{role === "owner" ? "Идоракунии пурраи сайт" : "Назорати ҳайати модераторӣ"}</h2><p>{role === "owner" ? "Шумо соҳиби асосии платформа ҳастед. Ҳуқуқи Owner тағйирнопазир аст." : "Шумо метавонед Moderator-ҳоро идора кунед. Ҳуқуқи Owner ва Admin тағйир дода намешавад."}</p></div>
        <span className="staff-role-pill">{roleLabels[role]}</span>
      </div>

      <div className="staff-metrics">
        <article><span>Ҳамаи мағозаҳо</span><strong>{metrics?.stores ?? "—"}</strong></article>
        <article><span>Интизори тасдиқ</span><strong>{metrics?.pending_stores ?? "—"}</strong></article>
        <article><span>Маҳсулот</span><strong>{metrics?.products ?? "—"}</strong></article>
        <article><span>Фармоишҳо</span><strong>{metrics?.orders ?? "—"}</strong></article>
        <article><span>Admin фаъол</span><strong>{metrics?.admins ?? 0}<small> / 3</small></strong></article>
        <article><span>Moderator фаъол</span><strong>{metrics?.moderators ?? 0}<small> / 10</small></strong></article>
      </div>

      <section className="staff-panel">
        <div className="staff-panel__heading"><div><span className="staff-eyebrow">ДАСТРАСӢ</span><h3>Илова кардани корманд</h3></div><span className="staff-panel__hint">Танҳо бо почтаи аккаунти сабтиномшуда</span></div>
        <form className="staff-add-form" onSubmit={submit}>
          <label>Почтаи электронии корбар<input type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="example@gmail.com" required /></label>
          {role === "owner" ? <label>Нақш<select value={newRole} onChange={(event) => setNewRole(event.target.value as "admin" | "moderator")}><option value="moderator">Moderator</option><option value="admin">Admin</option></select></label> : <label>Нақш<input value="Moderator" readOnly aria-label="Нақши таъиншаванда" /></label>}
          <button type="submit" disabled={!!busy}>{busy ? "Лаҳза..." : "Таъин кардан"}</button>
        </form>
        {notice ? <p className="staff-feedback staff-feedback--success" role="status">{notice}</p> : null}
        {error ? <p className="staff-feedback staff-feedback--error" role="alert">{error}</p> : null}
        <p className="staff-security-note">Парол, рамзи тасдиқ ва калидҳои махфӣ талаб ё намоиш дода намешаванд. Корбар бояд аввал аккаунт дошта бошад.</p>
      </section>

      <section className="staff-panel">
        <div className="staff-panel__heading"><div><span className="staff-eyebrow">ҲАЙАТИ ИДОРАКУНӢ</span><h3>Owner, Admin ва Moderator</h3></div><span className="staff-panel__hint">{staff.length} нафар</span></div>
        <div className="staff-list">
          {staff.map((member) => {
            const canManage = member.role !== "owner" && member.user_id !== currentUserId && (role === "owner" || member.role === "moderator");
            return <article className="staff-member" key={member.user_id}>
              <div className="staff-member__identity"><span className="staff-member__avatar">{member.role === "owner" ? "♛" : member.role === "admin" ? "◆" : "◈"}</span><div><strong>{member.email}</strong><small>{roleLabels[member.role]} · {new Date(member.created_at).toLocaleDateString("tg-TJ")}</small></div></div>
              <div className="staff-member__actions"><span className={member.active ? "staff-status staff-status--active" : "staff-status"}>{member.active ? "Фаъол" : "Боздошта"}</span>
                {canManage ? <>
                  <button type="button" disabled={!!busy} onClick={() => void runStaffAction(member.email, member.role, member.active ? "suspend" : "assign")}>{busy === member.email + (member.active ? "suspend" : "assign") ? "..." : member.active ? "Боздоштан" : "Фаъол кардан"}</button>
                  <button className="staff-remove" type="button" disabled={!!busy} onClick={() => { if (window.confirm("Ин корманд аз ҳайат хориҷ карда шавад?")) void runStaffAction(member.email, member.role, "remove"); }}>Хориҷ кардан</button>
                </> : null}
              </div>
            </article>;
          })}
          {!staff.length ? <p className="staff-empty">Ҳайати идоракунӣ ҳоло холӣ аст.</p> : null}
        </div>
      </section>

      <section className="staff-panel">
        <div className="staff-panel__heading"><div><span className="staff-eyebrow">AUDIT LOG</span><h3>Журнали амниятӣ</h3></div><span className="staff-panel__hint">50 ҳодисаи охирин</span></div>
        <div className="staff-audit-list">
          {audit.map((event) => <article className="staff-audit-row" key={event.id}><span className={"staff-audit-severity staff-audit-severity--" + event.severity}>{severityLabels[event.severity] ?? event.severity}</span><div><strong>{event.summary}</strong><small>{event.event_type} · {new Date(event.created_at).toLocaleString("tg-TJ")}</small></div></article>)}
          {!audit.length ? <p className="staff-empty">Ҳоло ҳодисаи сабтшуда нест.</p> : null}
        </div>
        <p className="staff-security-note">Журнал парол, токен ё матни хусусии чатҳоро нигоҳ намедорад.</p>
      </section>
    </div>
  );
}
