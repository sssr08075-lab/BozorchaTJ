import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getCartLines } from "@/lib/marketplace/cart";
import { getProductsByIds } from "@/lib/marketplace/products";
import { createOrderFromCart, removeFromCart, updateCartQuantity } from "@/app/cart/actions";

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ detailsError?: string; orderError?: string; lang?: string }>;
}) {
  const params = await searchParams;
  const ru = params.lang === "ru";
  const t = ru
    ? { title: "Корзина", description: "Просмотрите товары, выбранные для покупки.", addressError: "Укажите корректный адрес и номер телефона.", orderError: "Не удалось оформить заказ. Проверьте наличие товара и подключение к интернету.", unavailable: "Товар больше недоступен", removeHint: "Удалите этот товар из корзины.", decrease: "Уменьшить количество", increase: "Увеличить количество", remove: "Удалить", total: "Итого", paymentNote: "Оплата пока предусмотрена только при получении товара (наличными). Данные заказа и цена берутся из актуальной записи товара в базе.", delivery: "Данные доставки", address: "Адрес доставки", addressPlaceholder: "Город, улица, дом, ориентир...", phone: "Ваш номер телефона", confirm: "Подтвердить заказ", addMore: "Добавить другие товары", empty: "Корзина пуста", emptyHint: "Выберите товары в каталоге. Выбранное сохраняется на этом устройстве.", catalog: "Перейти в каталог" }
    : { title: "Сабад", description: "Маҳсулотеро, ки барои харид интихоб кардед, бинед.", addressError: "Суроға ё рақами телефонро дуруст ворид кунед.", orderError: "Фармоиш сабт нашуд. Мавҷудияти маҳсулот ва пайвасти интернетро санҷед.", unavailable: "Маҳсулоти дигар дастрас нест", removeHint: "Ин маҳсулотро аз сабад хориҷ кунед.", decrease: "Кам кардани миқдор", increase: "Зиёд кардани миқдор", remove: "Нест кардан", total: "Ҷамъ", paymentNote: "Пардохт ҳоло танҳо ҳангоми гирифтани мол (нақдӣ) пешбинӣ шудааст. Маълумоти фармоиш аз нархи воқеии маҳсулот дар база гирифта мешавад.", delivery: "Маълумоти расонидан", address: "Суроғаи расонидан", addressPlaceholder: "Шаҳр, кӯча, хона, нишона...", phone: "Рақами телефони шумо", confirm: "Тасдиқи фармоиш", addMore: "Илова кардани маҳсулоти дигар", empty: "Сабад холӣ аст", emptyHint: "Маҳсулотро аз каталог интихоб кунед. Интихобҳо дар ҳамин телефон нигоҳ дошта мешаванд.", catalog: "Ба каталог гузаштан" };
  const suffix = ru ? "?lang=ru" : "";
  const lines = await getCartLines();
  const products = await getProductsByIds(lines.map((line) => line.productId));
  const productMap = new Map(products.map((product) => [product.id, product]));
  const validLines = lines.filter((line) => productMap.has(line.productId));
  const total = validLines.reduce((sum, line) => {
    const product = productMap.get(line.productId);
    return sum + (product ? Number(product.price) * line.quantity : 0);
  }, 0);

  return (
    <InnerPage title={t.title} description={t.description} active="/cart">
      {lines.length ? (
        <div className="cart-list">
          {params.detailsError ? <p className="form-error" role="alert">{t.addressError}</p> : null}
          {params.orderError ? <p className="form-error" role="alert">{t.orderError}</p> : null}
          {lines.map((line) => {
            const product = productMap.get(line.productId);
            return (
              <article className="cart-line" key={line.productId}>
                <div className="cart-line__visual">{product?.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.photo_url} alt={product.name} />
                ) : "🛍️"}</div>
                <div className="cart-line__info">
                  <strong>{product?.name ?? t.unavailable}</strong>
                  {product ? <span>{new Intl.NumberFormat("en-US").format(Number(product.price)).replaceAll(",", " ")} сомонӣ</span> : <small>{t.removeHint}</small>}
                  <div className="cart-line__controls">
                    <form action={updateCartQuantity}><input name="productId" type="hidden" value={line.productId} /><input name="delta" type="hidden" value="-1" /><button aria-label={t.decrease} type="submit">−</button></form>
                    <b>{line.quantity}</b>
                    <form action={updateCartQuantity}><input name="productId" type="hidden" value={line.productId} /><input name="delta" type="hidden" value="1" /><button aria-label={t.increase} type="submit">+</button></form>
                    <form action={removeFromCart}><input name="productId" type="hidden" value={line.productId} /><button className="cart-remove" type="submit">{t.remove}</button></form>
                  </div>
                </div>
              </article>
            );
          })}
          <div className="cart-total"><span>{t.total}</span><strong>{new Intl.NumberFormat("en-US").format(total).replaceAll(",", " ")} сомонӣ</strong></div>
          <p className="sample-note">{t.paymentNote}</p>
          {validLines.length ? (
            <form action={createOrderFromCart} className="checkout-form">
              <h2>{t.delivery}</h2>
              <label htmlFor="shippingAddress">{t.address}</label>
              <textarea id="shippingAddress" name="shippingAddress" minLength={5} maxLength={500} required placeholder={t.addressPlaceholder} />
              <label htmlFor="buyerPhone">{t.phone}</label>
              <input id="buyerPhone" name="buyerPhone" type="tel" minLength={7} maxLength={30} required placeholder="+992 ..." />
              <button className="button button--green" type="submit">{t.confirm}</button>
            </form>
          ) : null}
          <Link className="button button--gold" href={`/catalog${suffix}`}>{t.addMore}</Link>
        </div>
      ) : (
        <div className="empty-state"><span>🛒</span><h2>{t.empty}</h2><p>{t.emptyHint}</p><Link className="button button--green" href={`/catalog${suffix}`}>{t.catalog} →</Link></div>
      )}
    </InnerPage>
  );
}
