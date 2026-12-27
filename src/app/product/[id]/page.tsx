import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getProductById } from "@/lib/marketplace/products";
import { addToCart } from "@/app/cart/actions";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductById(id);

  return (
    <InnerPage title="Маълумоти маҳсулот" description="Саҳифаи алоҳидаи маҳсулот бо пайванди мустақим." active="/catalog">
      <article className="detail-card">
        <div className="detail-art">
          {product?.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.photo_url} alt={product.name} />
          ) : "🛍️"}
        </div>
        <div>
          <span className="filter-note">{product?.category ?? "Категория"} · Рамз: {id}</span>
          <h2>{product?.name ?? "Маҳсулоти интихобшуда"}</h2>
          {product ? <strong className="detail-price">{product.formattedPrice} сомонӣ</strong> : null}
          <p>{product?.description ?? "Маълумоти маҳсулот аз Supabase бор карда мешавад, агар танзимоти пайвастшавӣ фаъол бошад."}</p>
          {product?.storeName ? <p>Мағоза: <strong>{product.storeName}</strong></p> : null}
          <div className="detail-actions">
            <form action={addToCart} className="detail-cart-form"><input name="productId" type="hidden" value={id} /><button className="button button--green" type="submit">Ба сабад гузоштан</button></form>
            {product ? <Link className="button button--gold" href={`/chat/start?storeId=${encodeURIComponent(product.store_id)}&productId=${encodeURIComponent(product.id)}`}>Ба фурӯшанда навиштан</Link> : null}
            {product?.storeSlug ? <Link className="button button--gold" href={`/stores/${product.storeSlug}`}>Дидани мағоза</Link> : null}
          </div>
        </div>
      </article>
    </InnerPage>
  );
}
