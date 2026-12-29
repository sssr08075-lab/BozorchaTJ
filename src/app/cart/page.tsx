import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getCartLines } from "@/lib/marketplace/cart";
import { getProductsByIds } from "@/lib/marketplace/products";
import { createOrderFromCart, removeFromCart, updateCartQuantity } from "@/app/cart/actions";

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ detailsError?: string; orderError?: string }>;
}) {
  const params = await searchParams;
  const lines = await getCartLines();
  const products = await getProductsByIds(lines.map((line) => line.productId));
  const productMap = new Map(products.map((product) => [product.id, product]));
  const validLines = lines.filter((line) => productMap.has(line.productId));
  const total = validLines.reduce((sum, line) => {
    const product = productMap.get(line.productId);
    return sum + (product ? Number(product.price) * line.quantity : 0);
  }, 0);

  return (
    <InnerPage title="Сабад" description="Маҳсулотеро, ки барои харид интихоб кардед, бинед." active="/cart">
      {lines.length ? (
        <div className="cart-list">
          {params.detailsError ? <p className="form-error" role="alert">Суроға ё рақами телефонро дуруст ворид кунед.</p> : null}
          {params.orderError ? <p className="form-error" role="alert">Фармоиш сабт нашуд. Мавҷудияти маҳсулот ва пайвасти интернетро санҷед.</p> : null}
          {lines.map((line) => {
            const product = productMap.get(line.productId);
            return (
              <article className="cart-line" key={line.productId}>
                <div className="cart-line__visual">{product?.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.photo_url} alt={product.name} />
                ) : "🛍️"}</div>
                <div className="cart-line__info">
                  <strong>{product?.name ?? "Маҳсулоти дигар дастрас нест"}</strong>
                  {product ? <span>{new Intl.NumberFormat("en-US").format(Number(product.price)).replaceAll(",", " ")} сомонӣ</span> : <small>Ин маҳсулотро аз сабад хориҷ кунед.</small>}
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
          <div className="cart-total"><span>Ҷамъ</span><strong>{new Intl.NumberFormat("en-US").format(total).replaceAll(",", " ")} сомонӣ</strong></div>
          <p className="sample-note">Пардохт ҳоло танҳо ҳангоми гирифтани мол (нақдӣ) пешбинӣ шудааст. Маълумоти фармоиш аз нархи воқеии маҳсулот дар база гирифта мешавад.</p>
          {validLines.length ? (
            <form action={createOrderFromCart} className="checkout-form">
              <h2>Маълумоти расонидан</h2>
              <label htmlFor="shippingAddress">Суроғаи расонидан</label>
              <textarea id="shippingAddress" name="shippingAddress" minLength={5} maxLength={500} required placeholder="Шаҳр, кӯча, хона, нишона..." />
              <label htmlFor="buyerPhone">Рақами телефони шумо</label>
              <input id="buyerPhone" name="buyerPhone" type="tel" minLength={7} maxLength={30} required placeholder="+992 ..." />
              <button className="button button--green" type="submit">Тасдиқи фармоиш</button>
            </form>
          ) : null}
          <Link className="button button--gold" href="/catalog">Илова кардани маҳсулоти дигар</Link>
        </div>
      ) : (
        <div className="empty-state"><span>🛒</span><h2>Сабад холӣ аст</h2><p>Маҳсулотро аз каталог интихоб кунед. Интихобҳо дар ҳамин телефон нигоҳ дошта мешаванд.</p><Link className="button button--green" href="/catalog">Ба каталог гузаштан →</Link></div>
      )}
    </InnerPage>
  );
}
