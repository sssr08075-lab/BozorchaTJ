import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

const prompts = [
  { icon: "🔎", title: "Ёфтани маҳсулот", text: "Ба ман дар ҷустуҷӯи маҳсулот ва интихоби категория кӯмак кун.", href: "/catalog" },
  { icon: "🛍️", title: "Чӣ тавр харид кунам?", text: "Қадамҳои харид, сабад ва фармоишро фаҳмон.", href: "/orders" },
  { icon: "🏪", title: "Чӣ тавр мағоза кушоям?", text: "Тартиби дархости фурӯшанда ва тасдиқи Owner-ро бин.", href: "/stores/new" },
  { icon: "🛡️", title: "Амният ва махфият", text: "Қоидаҳои ҳифзи маълумоти шахсиро хон.", href: "/settings" },
];

export default function AssistantPage() {
  return (
    <InnerPage title="Ёрдамчии BOZORCHA" description="Роҳнамо барои истифодаи бозор, ҷустуҷӯ ва фармоишҳо." active="/assistant">
      <section className="ai-chat-panel">
        <h2>Салом! Ман ёрдамчии BOZORCHA TJ ҳастам.</h2>
        <p>Ман метавонам тарзи истифодаи хизматрасониҳои сайтро фаҳмонам. Дар ин марҳила ҷавобҳо аз роҳнамоҳои дохилии барнома пешниҳод мешаванд; пайвасти модели AI ҳоло фаъол нест.</p>
        <div className="ai-prompt-list">
          {prompts.map((item) => <Link href={item.href} key={item.title}>{item.icon} {item.title}</Link>)}
        </div>
      </section>
      <div className="action-grid">
        {prompts.map((item) => <Link className="action-card action-card--green" href={item.href} key={item.title}><span>{item.icon}</span><strong>{item.title}</strong><small>{item.text}</small><b>Кушодан →</b></Link>)}
      </div>
    </InnerPage>
  );
}
