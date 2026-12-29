"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { StaffMember, StaffRole } from "@/lib/marketplace/admin";

export function AdminStaffManager({ role, members }: { role: "owner" | "admin"; members: StaffMember[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "moderator">(role === "owner" ? "admin" : "moderator");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function runAction(targetEmail: string, targetRole: StaffRole, action: "assign" | "suspend" | "remove") {
    setBusy(targetEmail + action);
    setMessage("");
    setError("");
    try {
      const supabase = createClient();
      const result = role === "owner"
        ? await supabase.rpc("owner_manage_staff_by_email", { p_email: targetEmail, p_role: targetRole, p_action: action })
        : await supabase.rpc("admin_manage_moderator_by_email", { p_email: targetEmail, p_action: action });
      if (result.error) throw new Error(result.error.message);
      setMessage(action === "assign" ? "Дастрасӣ дода шуд." : action === "suspend" ? "Дастрасӣ муваққатан боздошта шуд." : "Корманд аз гурӯҳ хориҷ шуд.");
      if (action === "assign") setEmail("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Амалиёт иҷро нашуд.");
    } finally {
      setBusy("");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError("Почтаи электронии дуруст ворид кунед.");
      return;
    }
    void runAction(normalized, role === "owner" ? newRole : "moderator", "assign");
  }

  return (
    <div className="staff-manager">
      <form className="staff-add-form" onSubmit={submit}>
        <label htmlFor="staff-email">Email-и шахси сабтиномшуда</label>
        <input id="staff-email" type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" required />
        {role === "owner" ? (
          <label className="staff-role-select">Нақш
            <select value={newRole} onChange={(event) => setNewRole(event.target.value as "admin" | "moderator")}>
              <option value="admin">Admin — то 3 нафар</option>
              <option value="moderator">Moderator — то 10 нафар</option>
            </select>
          </label>
        ) : null}
        <button type="submit" disabled={Boolean(busy)}>Илова кардан</button>
      </form>

      {message ? <p className="staff-feedback staff-feedback--success" role="status">{message}</p> : null}
      {error ? <p className="staff-feedback staff-feedback--error" role="alert">{error}</p> : null}

      <div className="staff-list">
        {members.map((member) => {
          const protectedMember = member.role === "owner" || (role === "admin" && member.role !== "moderator");
          const actionBusy = busy.startsWith(member.email);
          return (
            <article className="staff-member" key={member.user_id}>
              <div className="staff-member__info">
                <strong>{member.email}</strong>
                <span>{member.role === "owner" ? "Соҳиби асосӣ" : member.role === "admin" ? "Admin" : "Moderator"}</span>
                <small>{member.active ? "Фаъол" : "Боздошташуда"}</small>
              </div>
              {!protectedMember ? (
                <div className="staff-member__actions">
                  {member.active ? (
                    <button type="button" disabled={Boolean(busy)} onClick={() => void runAction(member.email, member.role, "suspend")}>Боздоштан</button>
                  ) : (
                    <button type="button" disabled={Boolean(busy)} onClick={() => void runAction(member.email, member.role, "assign")}>Фаъол кардан</button>
                  )}
                  <button className="staff-remove" type="button" disabled={Boolean(busy)} onClick={() => void runAction(member.email, member.role, "remove")}>Хориҷ кардан</button>
                </div>
              ) : <span className="staff-protected">Муҳофизатшуда</span>}
              {actionBusy ? <small>Иҷро шуда истодааст...</small> : null}
            </article>
          );
        })}
        {members.length === 0 ? <p className="staff-empty">Ҳоло корманди фаъол нест.</p> : null}
      </div>
      <p className="staff-note">Маҳдудиятҳо ва ҳуқуқҳо дар базаи Supabase санҷида мешаванд; тугмаҳои интерфейс худ аз худ иҷозат намедиҳанд.</p>
    </div>
  );
}
