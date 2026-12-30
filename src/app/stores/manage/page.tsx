import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { ProductCreateForm } from "@/components/product-create-form";
import { ProductDeleteButton } from "@/components/product-delete-button";
import { SellerStories } from "@/components/seller-stories";
import { getMyStore, getMyStoreProducts, getMyMediaUsage, getMyStories } from "@/lib/marketplace/seller";

export default async function ManageStorePage() {
  const store = await getMyStore();
  const products = store ? await getMyStoreProducts(store.id) : [];
  const mediaUsage = store?.status === "approved" ? await getMyMediaUsage() : null;
  const stories = store?.status === "approved" ? await getMyStories() : [];

  return (
    <InnerPage title="Идоракунии мағоза" description="Маълумоти мағоза ва маҳсулоти худро идора кунед." active="/sales">
      {!store ? (
        <div className="empty-state"><span>🏪</span><h2>Мағозаи шумо ёфт нашуд</h2><p>Аввал мағозаро сабт кунед ё ба аккаунти соҳиби он ворид шавед.</p><Link className="button button--green" href="/stores/new">Кушодани мағоза →</Link></div>
      ) : store.status !== "approved" ? (
        <div className="empty-state"><span>⏳</span><h2>Мағоза дар интизори тасдиқ аст</h2><p>Пас аз тасдиқи администратор шумо метавонед маҳсулот илова кунед.</p><span className="store-status">Ҳолат: {store.status}</span></div>
      ) : (
        <>
          <div className="seller-store-heading">
            <div><span className="store-status">Мағозаи фаъол</span><h2>{store.name}</h2></div>
            {store.public_slug ? <Link className="text-link" href={`/stores/${store.public_slug}`}>Саҳифаи оммавӣ →</Link> : null}
          </div>
          {mediaUsage ? (
            <section className="store-form-panel">
              <h2>Квота ва истифодаи медиа</h2>
              <p>Аксҳо: {mediaUsage.images_used} / {mediaUsage.images_limit} · Видеоҳо: {mediaUsage.videos_used} / {mediaUsage.videos_limit}</p>
              <p>Stories имрӯз: {mediaUsage.stories_today} / {mediaUsage.stories_daily_limit} · минтақаи вақт: Тоҷикистон</p>
              <p className="sample-note">Аксҳо то 2048 px ва 3 МБ фишурда мешаванд. Логотипи мағоза низ ба квотаи аксҳо дохил мешавад.</p>
            </section>
          ) : null}
          <SellerStories initialStories={stories} storiesUsed={mediaUsage?.stories_today ?? 0} storiesLimit={mediaUsage?.stories_daily_limit ?? 5} />
          <section className="store-form-panel">
            <h2>Илова кардани маҳсулот</h2>
            <p>Акс, ном, нарх ва тавсифи маҳсулотро ворид кунед.</p>
            <ProductCreateForm storeId={store.id} />
          </section>
          <section className="seller-products">
            <div className="section-heading"><div><span className="section-heading__symbol">▦</span><h2>Маҳсулоти мағоза</h2></div><span className="filter-note">{products.length} адад</span></div>
            {products.length ? products.map((product) => (
              <article className="seller-product" key={product.id}>
                <div className="seller-product__image">
                  {product.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.photo_url} alt={product.name} />
                  ) : "🛍️"}
                </div>
                <div className="seller-product__info"><strong>{product.name}</strong><span>{new Intl.NumberFormat("en-US").format(Number(product.price)).replaceAll(",", " ")} сомонӣ</span><small>{product.category}</small></div>
                <ProductDeleteButton productId={product.id} />
              </article>
            )) : <p className="sample-note">Ҳоло маҳсулот илова нашудааст.</p>}
          </section>
        </>
      )}
    </InnerPage>
  );
}
