import Link from "next/link";
import { addToCart } from "@/app/cart/actions";
import { addToFavorites } from "@/app/profile/favorites/actions";

export type ProductCardData = {
  id: string;
  title: string;
  price: string;
  badge: string;
  art: string;
  tone: "violet" | "blue" | "slate";
  imageUrl?: string | null;
  storeName?: string;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <article className="product-card">
      <Link className="product-card__main" href={`/product/${product.id}`}>
        <span className="product-card__top"><span className="product-card__badge">{product.badge}</span><form action={addToFavorites}><input name="productId" type="hidden" value={product.id} /><button className="product-card__favorite" aria-label="Илова ба дӯстдоштаҳо" type="submit">♡</button></form></span>
        <span className={`product-card__visual product-card__visual--${product.tone}`}>
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.title} loading="lazy" />
          ) : (
            <span aria-hidden="true">{product.art}</span>
          )}
        </span>
        <span className="product-card__title">{product.title}</span>
        {product.storeName ? <span className="product-card__store">{product.storeName}</span> : null}
        <strong className="product-card__price">{product.price} <small>сомонӣ</small></strong>
      </Link>
      <form action={addToCart} className="product-card__action">
        <input name="productId" type="hidden" value={product.id} />
        <button type="submit"><span aria-hidden="true">🛒</span> Ба сабад</button>
      </form>
    </article>
  );
}
