import { notFound } from "next/navigation";
import { InnerPage } from "@/components/inner-page";
import { AdminStoreActions } from "@/components/admin-store-actions";
import { getPendingStores, isOwnerAdmin } from "@/lib/marketplace/admin";

export default async function AdminPage() {
  if (!(await isOwnerAdmin())) notFound();
  const stores = await getPendingStores();

  return (
    <InnerPage title="Панели идоракунӣ" description="Танҳо барои соҳиби асосии BOZORCHA TJ." active="/profile">
      <section className="admin-summary">
        <span>Дархостҳои интизорӣ</span>
        <strong>{stores.length}</strong>
      </section>
      {stores.length ? (
        <div className="admin-store-list">
          {stores.map((store) => (
            <article className="admin-store-card" key={store.id}>
              <div className="admin-store-card__logo">
                {store.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={store.logo_url} alt={store.name} />
                ) : "🏪"}
              </div>
              <div className="admin-store-card__info">
                <strong>{store.name}</strong>
                <span>{store.phone}</span>
                <small>{store.address ?? "Суроға нишон дода нашудааст"}</small>
                <small>Дархост: {new Date(store.created_at).toLocaleDateString("tg-TJ")}</small>
                <AdminStoreActions store={store} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state"><span>✓</span><h2>Дархости нав нест</h2><p>Мағозаҳои интизори тасдиқ дар ҳамин ҷо пайдо мешаванд.</p></div>
      )}
    </InnerPage>
  );
}
