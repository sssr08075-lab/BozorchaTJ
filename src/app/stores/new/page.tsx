import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

export default function NewStorePage() {
  return (
    <InnerPage title="Кушодани мағоза" description="Мағозаи худро дар BOZORCHA TJ ба харидорон муаррифӣ кунед." active="/sales">
      <div className="empty-state"><span>🏪</span><h2>Бақайдгирии фурӯшанда</h2><p>Формаи сабти мағоза баъди пайваст шудани Supabase Auth ва Storage фаъол мешавад. Акси мағоза низ бор карда мешавад.</p><Link className="button button--green" href="/auth">Аввал ворид шавед →</Link></div>
    </InnerPage>
  );
}
