import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

export default function OrdersPage() {
  return (
    <InnerPage title="Фармоишҳо" description="Ҳолати фармоишҳо ва таърихи харидҳои худро пайгирӣ кунед." active="/orders">
      <div className="empty-state"><span>📦</span><h2>Ҳоло фармоише нест</h2><p>Вақте ки маҳсулот фармоиш медиҳед, маълумоти он дар ҳамин ҷо пайдо мешавад.</p><Link className="button button--green" href="/catalog">Ба каталог гузаштан →</Link></div>
    </InnerPage>
  );
}
