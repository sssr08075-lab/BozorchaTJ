import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <InnerPage title="Маълумоти маҳсулот" description="Саҳифаи алоҳидаи маҳсулот бо пайванди мустақим." active="/catalog">
      <article className="detail-card"><div className="detail-art">🛍️</div><div><span className="filter-note">Рамзи маҳсулот: {id}</span><h2>Маҳсулоти интихобшуда</h2><p>Маълумоти нарх, аксҳо, тавсиф, мағоза ва дастрасӣ аз Supabase бор карда мешавад.</p><div className="detail-actions"><Link className="button button--green" href={`/cart?add=${encodeURIComponent(id)}`}>Ба сабад гузоштан</Link><Link className="button button--gold" href="/chat">Ба фурӯшанда навиштан</Link></div></div></article>
    </InnerPage>
  );
}
