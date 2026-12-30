import { notFound } from "next/navigation";
import { InnerPage } from "@/components/inner-page";
import { AdminStoreActions } from "@/components/admin-store-actions";
import { AdminStaffManager } from "@/components/admin-staff-manager";
import {
  getCurrentStaffRole,
  getOwnerDashboardMetrics,
  getPendingStores,
  getStaffMembers,
} from "@/lib/marketplace/admin";

export default async function AdminPage() {
  const role = await getCurrentStaffRole();
  if (role !== "owner" && role !== "admin") notFound();

  const isOwner = role === "owner";
  const [stores, staff, metrics] = await Promise.all([
    isOwner ? getPendingStores() : Promise.resolve([]),
    getStaffMembers(),
    getOwnerDashboardMetrics(),
  ]);

  return (
    <InnerPage title={isOwner ? "Панели Owner" : "Панели Admin"} description="Идоракунии амнияти BOZORCHA TJ." active="/profile">
      {metrics ? (
        <section className="owner-metrics" aria-label="Нишондиҳандаҳои бозор">
          <article><span>Мағозаҳо</span><strong>{metrics.stores}</strong></article>
          <article><span>Маҳсулот</span><strong>{metrics.products}</strong></article>
          <article><span>Фармоишҳо</span><strong>{metrics.orders}</strong></article>
          <article><span>Admin фаъол</span><strong>{metrics.admins}</strong></article>
          <article><span>Moderator фаъол</span><strong>{metrics.moderators}</strong></article>
        </section>
      ) : null}

      <section className="staff-panel">
        <div className="staff-panel__heading">
          <div><h2>Гурӯҳи идоракунӣ</h2><p>{isOwner ? "Шумо метавонед Admin ва Moderator таъин ё хориҷ кунед." : "Шумо метавонед танҳо Moderator-ҳоро идора кунед."}</p></div>
          <span className="staff-role-pill">{isOwner ? "OWNER" : "ADMIN"}</span>
        </div>
        <AdminStaffManager role={role} members={staff} />
      </section>

      {isOwner ? (
        <section className="owner-pending-section">
          <h2>Дархостҳои мағозаҳо</h2>
          <section className="admin-summary"><span>Дархостҳои интизорӣ</span><strong>{stores.length}</strong></section>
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
                    <strong>{store.name}</strong><span>{store.phone}</span>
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
        </section>
      ) : null}
    </InnerPage>
  );
}
