import Link from "next/link";
import { redirect } from "next/navigation";
import { InnerPage } from "@/components/inner-page";
import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import { getCurrentStaffRole } from "@/lib/marketplace/admin";
import { getMyStore } from "@/lib/marketplace/seller";

const links = [
  { href: "/profile/favorites", icon: "♡", title: "Дӯстдоштаҳо" },
  { href: "/orders", icon: "▣", title: "Фармоишҳои ман" },
  { href: "/stores", icon: "⌂", title: "Мағозаҳо" },
  { href: "/settings", icon: "⚙", title: "Танзимоти аккаунт" },
];

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ store?: string }> }) {
  const { store } = await searchParams;
  let email: string | null = null;
  const staffRole = await getCurrentStaffRole();
  const canOpenDashboard = staffRole === "owner" || staffRole === "admin";
  const myStore = await getMyStore();

  if (hasSupabasePublicEnv()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    if (!error && typeof data?.claims?.email === "string") {
      email = data.claims.email;
    }
  }

  return (
    <InnerPage title="Профил аккаунт" description="Маълумоти шахсӣ, фармоишҳо ва мағозаи худро идора кунед." active="/profile">
      {store === "pending" ? <div className="notice notice--success">Дархости мағоза қабул шуд. Пас аз тасдиқи администратор саҳифаи он фаъол мешавад.</div> : null}
      <div className="profile-card">
        <div className="profile-avatar">👤</div>
        <div>
          <strong>{email ?? "Меҳмон"}</strong>
          <span>{email ? "Шумо ба аккаунти худ ворид шудаед." : "Барои истифодаи ҳамаи имкониятҳо ворид шавед."}</span>
        </div>
        {email ? <form action={signOut}><button className="profile-signout" type="submit">Баромадан</button></form> : <Link href="/auth">Даромадан</Link>}
      </div>
      <div className="link-list">{[...links, ...(myStore ? [{ href: "/stores/manage", icon: "🏪", title: "Идоракунии мағоза" }] : []), ...(canOpenDashboard ? [{ href: "/dashboard", icon: "♛", title: "Панели идоракунӣ" }] : []), ...(staffRole === "owner" ? [{ href: "/admin", icon: "✓", title: "Тасдиқи мағозаҳо" }] : [])].map((item) => <Link href={item.href} key={item.href}><span>{item.icon}</span><strong>{item.title}</strong><b>→</b></Link>)}</div>
    </InnerPage>
  );
}
