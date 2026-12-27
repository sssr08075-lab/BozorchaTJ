import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

export default function SalesPage() {
  return (
    <InnerPage title="Фурӯш + Чат" description="Маҳсулот фурӯшед ё бо мағозаҳо мустақиман тамос гиред." active="/sales">
      <div className="action-grid">
        <Link className="action-card action-card--green" href="/stores"><span>🏪</span><strong>Мағозаҳо</strong><small>Мағозаҳо ва фурӯшандагонро бинед.</small><b>Кушодан →</b></Link>
        <Link className="action-card action-card--gold" href="/chat"><span>💬</span><strong>Чатҳо</strong><small>Суҳбатҳои харид ва фурӯш.</small><b>Кушодан →</b></Link>
        <Link className="action-card action-card--red" href="/stores/new"><span>＋</span><strong>Мағозаи худро кушоед</strong><small>Профили фурӯшанда ва маҳсулот илова кунед.</small><b>Оғоз кардан →</b></Link>
      </div>
    </InnerPage>
  );
}
