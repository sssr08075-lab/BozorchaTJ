import { notFound } from "next/navigation";
import { InnerPage } from "@/components/inner-page";
import { AdminStoreActions } from "@/components/admin-store-actions";
import { getCurrentStaffRole, getPendingStores } from "@/lib/marketplace/admin";

export default async function AdminPage() {
  const role = await getCurrentStaffRole();
  if (role !== "owner" && role !== "admin") notFound();
  const stores = await getPendingStores();

  return (
    <InnerPage title="Назорати мағозаҳо" description="Дархостҳои мағоза ва ҳолати тасдиқ." active="/profile">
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
                {role === "owner" ? <AdminStoreActions store={store} /> : <span className="staff-readonly">Назорати Admin · тасдиқ танҳо аз ҷониби Owner</span>}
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
