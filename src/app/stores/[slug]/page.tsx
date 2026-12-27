import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getApprovedStore } from "@/lib/marketplace/stores";

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await getApprovedStore(slug);

  return (
    <InnerPage title={store?.name ?? "Мағоза"} description="Саҳифаи оммавии фурӯшанда дар BOZORCHA TJ." active="/sales">
      {store ? (
        <section className="store-profile">
          <div className="store-profile__avatar">
            {store.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={store.logo_url} alt={store.name} />
            ) : "🏪"}
          </div>
          <div className="store-profile__info">
            <span className="store-status">Мағозаи тасдиқшуда</span>
            <h2>{store.name}</h2>
            {store.address ? <p>📍 {store.address}</p> : null}
            {store.phone ? <p>☎ {store.phone}</p> : null}
            <div className="store-profile__links">
              {store.whatsapp ? <a href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a> : null}
              {store.instagram ? <a href={store.instagram.startsWith("http") ? store.instagram : `https://instagram.com/${store.instagram.replace("@", "")}`} target="_blank" rel="noreferrer">Instagram</a> : null}
              {store.telegram ? <a href={store.telegram.startsWith("http") ? store.telegram : `https://t.me/${store.telegram.replace("@", "")}`} target="_blank" rel="noreferrer">Telegram</a> : null}
            </div>
          </div>
        </section>
      ) : (
        <div className="empty-state"><span>🏪</span><h2>Мағоза ёфт нашуд</h2><p>Ин саҳифа вуҷуд надорад ё мағоза ҳоло тасдиқ нашудааст.</p><Link className="button button--green" href="/stores">Ҳамаи мағозаҳо →</Link></div>
      )}
    </InnerPage>
  );
}
