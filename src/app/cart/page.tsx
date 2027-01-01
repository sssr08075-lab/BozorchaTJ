import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getCartLines } from "@/lib/marketplace/cart";
import { getProductsByIds } from "@/lib/marketplace/products";
import { removeFromCart, updateCartQuantity } from "@/app/cart/actions";

export default async function CartPage() {
  const lines = await getCartLines();
  const products = await getProductsByIds(lines.map((line) => line.productId));
  const productMap = new Map(products.map((product) => [product.id, product]));
  const total = lines.reduce((sum, line) => {
    const product = productMap.get(line.productId);
    return sum + (product ? Number(product.price) * line.quantity : 0);
  }, 0);

  return (
    <InnerPage title="Сабад" description="Маҳсулотеро, ки барои харид интихоб кардед, бинед." active="/catalog">
      {lines.length ? (
        <div className="cart-list">
          {lines.map((line) => {
            const product = productMap.get(line.productId);
            return (
              <article className="cart-line" key={line.productId}>
                <div className="cart-line__visual">{product?.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.photo_url} alt={product.name} />
                ) : "🛍️"}</div>
                <div className="cart-line__info">
                  <strong>{product?.name ?? "Маҳсулоти интихобшуда"}</strong>
                  {product ? <span>{new Intl.NumberFormat("en-US").format(Number(product.price)).replaceAll(",", " ")} сомонӣ</span> : <small>Рамзи маҳсулот: {line.productId}</small>}
                  <div className="cart-line__controls">
                    <form action={updateCartQuantity}><input name="productId" type="hidden" value={line.productId} /><input name="delta" type="hidden" value="-1" /><button aria-label="Кам кардани миқдор" type="submit">−</button></form>
                    <b>{line.quantity}</b>
                    <form action={updateCartQuantity}><input name="productId" type="hidden" value={line.productId} /><input name="delta" type="hidden" value="1" /><button aria-label="Зиёд кардани миқдор" type="submit">+</button></form>
                    <form action={removeFromCart}><input name="productId" type="hidden" value={line.productId} /><button className="cart-remove" type="submit">Нест кардан</button></form>
                  </div>
                </div>
              </article>
            );
          })}
          <div className="cart-total"><span>Ҷамъ (барои маҳсулоти аз база гирифташуда)</span><strong>{new Intl.NumberFormat("en-US").format(total).replaceAll(",", " ")} сомонӣ</strong></div>
          <p className="sample-note">Пардохт ҳоло фаъол нест. Пеш аз фармоиши воқеӣ нарх, дастрасӣ ва маълумоти фурӯшанда бояд тасдиқ шаванд.</p>
          <Link className="button button--green" href="/catalog">Илова кардани маҳсулоти дигар</Link>
        </div>
      ) : (
        <div className="empty-state"><span>🛒</span><h2>Сабад холӣ аст</h2><p>Маҳсулотро аз каталог интихоб кунед. Интихобҳо дар ҳамин телефон нигоҳ дошта мешаванд.</p><Link className="button button--green" href="/catalog">Ба каталог гузаштан →</Link></div>
      )}
    </InnerPage>
  );
}
