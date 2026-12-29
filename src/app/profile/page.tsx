import Link from "next/link";
import { redirect } from "next/navigation";
import { InnerPage } from "@/components/inner-page";
import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import { getCurrentStaffRole } from "@/lib/marketplace/admin";
import { getMyStore } from "@/lib/marketplace/seller";

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ store?: string; lang?: string }> }) {
  const { store, lang } = await searchParams;
  const ru = lang === "ru";
  let email: string | null = null;
  const staffRole = await getCurrentStaffRole();
  const canOpenAdmin = staffRole === "owner" || staffRole === "admin";
  const myStore = await getMyStore();
  const labels = ru
    ? { title: "Профиль", description: "Управляйте личными данными, заказами и магазином.", pending: "Заявка на магазин принята. Страница станет доступна после одобрения администратора.", guest: "Гость", signed: "Вы вошли в свой аккаунт.", guestHint: "Войдите, чтобы использовать все возможности.", login: "Войти", logout: "Выйти", favorites: "Избранное", orders: "Мои заказы", chats: "Сообщения с продавцами", stores: "Магазины", settings: "Настройки аккаунта", manage: "Управление магазином", admin: "Панель управления" }
    : { title: "Профил аккаунт", description: "Маълумоти шахсӣ, фармоишҳо ва мағозаи худро идора кунед.", pending: "Дархости мағоза қабул шуд. Пас аз тасдиқи администратор саҳифаи он фаъол мешавад.", guest: "Меҳмон", signed: "Шумо ба аккаунти худ ворид шудаед.", guestHint: "Барои истифодаи ҳамаи имкониятҳо ворид шавед.", login: "Даромадан", logout: "Баромадан", favorites: "Дӯстдоштаҳо", orders: "Фармоишҳои ман", chats: "Паёмҳо бо фурӯшандагон", stores: "Мағозаҳо", settings: "Танзимоти аккаунт", manage: "Идоракунии мағоза", admin: "Панели идоракунӣ" };
  const suffix = ru ? "?lang=ru" : "";
  const links = [
    { href: "/profile/favorites", icon: "♡", title: labels.favorites },
    { href: "/orders" + suffix, icon: "▣", title: labels.orders },
    { href: "/chat", icon: "💬", title: labels.chats },
    { href: "/stores", icon: "⌂", title: labels.stores },
    { href: "/settings" + suffix, icon: "⚙", title: labels.settings },
  ];

  if (hasSupabasePublicEnv()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    if (!error && typeof data?.claims?.email === "string") email = data.claims.email;
  }

  return (
    <InnerPage title={labels.title} description={labels.description} active="/profile">
      {store === "pending" ? <div className="notice notice--success">{labels.pending}</div> : null}
      <div className="profile-card">
        <div className="profile-avatar">👤</div>
        <div><strong>{email ?? labels.guest}</strong><span>{email ? labels.signed : labels.guestHint}</span></div>
        {email ? <form action={signOut}><button className="profile-signout" type="submit">{labels.logout}</button></form> : <Link href={ru ? "/auth?lang=ru" : "/auth"}>{labels.login}</Link>}
      </div>
      <div className="link-list">{[...links, ...(myStore ? [{ href: "/stores/manage" + suffix, icon: "🏪", title: labels.manage }] : []), ...(canOpenAdmin ? [{ href: "/admin" + suffix, icon: "♛", title: labels.admin }] : [])].map((item) => <Link href={item.href} key={item.href}><span>{item.icon}</span><strong>{item.title}</strong><b>→</b></Link>)}</div>
    </InnerPage>
  );
}
