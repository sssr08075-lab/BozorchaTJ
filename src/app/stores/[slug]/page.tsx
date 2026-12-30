import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getApprovedStore, getPublicStories } from "@/lib/marketplace/stores";
import { PublicStories } from "@/components/public-stories";

function socialUrl(value: string, base: string) {
  return value.startsWith("http") ? value : `${base}${value.replace(/^@/, "")}`;
}

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await getApprovedStore(slug);
  const stories = store ? await getPublicStories(store.id) : [];

  return (
    <InnerPage title={store?.name ?? "Мағоза"} description="Саҳифаи оммавии фурӯшанда дар BOZORCHA TJ." active="/catalog">
      {store ? (
        <>
        <section className="store-profile">
          <div className="store-profile__avatar">
            {store.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={store.logo_url} alt={store.name} />
            ) : "🏪"}
          </div>
          <div className="store-profile__info">
            <span className="store-status">✓ Мағозаи тасдиқшуда</span>
            <h2>{store.name}</h2>
            {store.address ? <p>📍 {store.address}</p> : null}
            {store.phone ? <p>☎ <a href={`tel:${store.phone.replace(/[^+0-9]/g, "")}`}>{store.phone}</a></p> : null}
            <div className="store-profile__links" aria-label="Роҳҳои тамос бо мағоза">
              {store.whatsapp ? <a href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a> : null}
              {store.telegram ? <a href={socialUrl(store.telegram, "https://t.me/")} target="_blank" rel="noreferrer">Telegram</a> : null}
              {store.instagram ? <a href={socialUrl(store.instagram, "https://instagram.com/")} target="_blank" rel="noreferrer">Instagram</a> : null}
              {store.tiktok ? <a href={socialUrl(store.tiktok, "https://www.tiktok.com/@")} target="_blank" rel="noreferrer">TikTok</a> : null}
              {store.facebook ? <a href={socialUrl(store.facebook, "https://facebook.com/")} target="_blank" rel="noreferrer">Facebook</a> : null}
            </div>
          </div>
        </section>
        {stories.length ? <PublicStories stories={stories} title="Stories-и ин мағоза" compact /> : null}
        </>
      ) : (
        <div className="empty-state"><span>🏪</span><h2>Мағоза ёфт нашуд</h2><p>Ин саҳифа вуҷуд надорад ё мағоза ҳоло тасдиқ нашудааст.</p><Link className="button button--green" href="/stores">Ҳамаи мағозаҳо →</Link></div>
      )}
    </InnerPage>
  );
}
