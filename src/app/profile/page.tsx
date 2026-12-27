import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

const links = [{ href: "/profile/favorites", icon: "♡", title: "Дӯстдоштаҳо" }, { href: "/orders", icon: "▣", title: "Фармоишҳои ман" }, { href: "/stores", icon: "⌂", title: "Мағозаи ман" }, { href: "/settings", icon: "⚙", title: "Танзимоти аккаунт" }];

export default function ProfilePage() {
  return (
    <InnerPage title="Профил аккаунт" description="Маълумоти шахсӣ, фармоишҳо ва мағозаи худро идора кунед." active="/profile">
      <div className="profile-card"><div className="profile-avatar">👤</div><div><strong>Меҳмон</strong><span>Ба аккаунт ворид шавед ё сабти ном кунед.</span></div><Link href="/auth">Даромадан</Link></div>
      <div className="link-list">{links.map((item) => <Link href={item.href} key={item.href}><span>{item.icon}</span><strong>{item.title}</strong><b>→</b></Link>)}</div>
    </InnerPage>
  );
}
