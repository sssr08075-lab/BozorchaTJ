import Link from "next/link";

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
        <span className="product-card__badge">{product.badge}</span>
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
      <Link className="product-card__action" href={`/cart?add=${product.id}`}>
        <span aria-hidden="true">🛒</span> Ба сабад
      </Link>
    </article>
  );
}
