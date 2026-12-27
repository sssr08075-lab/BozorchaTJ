import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getApprovedStores } from "@/lib/marketplace/stores";

export default async function StoresPage() {
  const stores = await getApprovedStores();

  return (
    <InnerPage title="Мағозаҳо" description="Мағозаҳо ва фурӯшандагони бозори Тоҷикистон." active="/sales">
      {stores.length ? (
        <div className="store-grid">
          {stores.map((store) => (
            <Link className="store-card" href={`/stores/${store.public_slug ?? store.id}`} key={store.id}>
              <span className="store-card__avatar">
                {store.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={store.logo_url} alt="" />
                ) : "🏪"}
              </span>
              <span className="store-card__body"><strong>{store.name}</strong><small>{store.address ?? "Тоҷикистон"}</small><b>Дидани мағоза →</b></span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state"><span>🏪</span><h2>Мағозаҳо ҳоло дастрас нестанд</h2><p>Пас аз танзими Supabase, мағозаҳои тасдиқшуда дар ин ҷо намоиш дода мешаванд.</p></div>
      )}
    </InnerPage>
  );
}
