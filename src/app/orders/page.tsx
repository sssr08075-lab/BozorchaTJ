import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getMyOrders } from "@/lib/marketplace/orders";
import { updateOrderStatus } from "@/app/orders/actions";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ placed?: string; updated?: string; statusError?: string; lang?: string }>;
}) {
  const [result, params] = await Promise.all([getMyOrders(), searchParams]);
  const ru = params.lang === "ru";
  const t = ru
    ? { title: "Заказы", description: "Отслеживайте статусы заказов и историю покупок.", loginTitle: "Сначала войдите", loginText: "Войдите в аккаунт, чтобы просматривать личные заказы.", login: "Войти", placed: "Заказ принят. Продавец свяжется с вами.", updated: "Статус заказа обновлён.", statusError: "Это изменение статуса не разрешено.", quantity: "Количество", order: "Заказ", address: "Адрес", phone: "Телефон", accept: "Принять заказ", prepared: "Заказ подготовлен", ship: "Отправить", received: "Получил", cancel: "Отменить", empty: "Пока нет заказов", emptyText: "Когда вы закажете товар, информация появится здесь.", catalog: "Перейти в каталог" }
    : { title: "Фармоишҳо", description: "Ҳолати фармоишҳо ва таърихи харидҳои худро пайгирӣ кунед.", loginTitle: "Аввал ворид шавед", loginText: "Барои дидани фармоишҳои шахсӣ ба аккаунти худ ворид шавед.", login: "Даромадан", placed: "Фармоиш қабул шуд. Фурӯшанда бо шумо тамос мегирад.", updated: "Ҳолати фармоиш нав карда шуд.", statusError: "Ин тағйири ҳолат иҷозат дода нашуд.", quantity: "Миқдор", order: "Фармоиш", address: "Суроға", phone: "Телефон", accept: "Қабул кардани фармоиш", prepared: "Омода шуд", ship: "Фиристодан", received: "Гирифтам", cancel: "Бекор кардан", empty: "Ҳоло фармоише нест", emptyText: "Вақте ки маҳсулот фармоиш медиҳед, маълумоти он дар ҳамин ҷо пайдо мешавад.", catalog: "Ба каталог гузаштан" };
  const suffix = ru ? "?lang=ru" : "";
  const statusLabels: Record<string, string> = ru
    ? { new: "Новый", accepted: "Принят", prepared: "Готовится", shipped: "Отправлен", completed: "Завершён", cancelled: "Отменён" }
    : { new: "Нав", accepted: "Қабул шуд", prepared: "Омода мешавад", shipped: "Фиристода шуд", completed: "Анҷом ёфт", cancelled: "Бекор шуд" };

  return (
    <InnerPage title={t.title} description={t.description} active="/orders">
      {result === null ? (
        <div className="empty-state"><span>🔐</span><h2>{t.loginTitle}</h2><p>{t.loginText}</p><Link className="button button--green" href={`/auth${suffix}`}>{t.login} →</Link></div>
      ) : result.orders.length ? (
        <div className="orders-list">
          {params.placed ? <p className="success-note" role="status">{t.placed}</p> : null}
          {params.updated ? <p className="success-note" role="status">{t.updated}</p> : null}
          {params.statusError ? <p className="form-error" role="alert">{t.statusError}</p> : null}
          {result.orders.map((order) => {
            const isBuyer = order.buyer_id === result.userId;
            const isSeller = order.seller_id === result.userId;
            const nextStatus = isBuyer
              ? (order.status === "new" ? "cancelled" : order.status === "shipped" ? "completed" : null)
              : isSeller
                ? ({ new: "accepted", accepted: "prepared", prepared: "shipped" } as Record<string, string>)[order.status] ?? (order.status === "new" ? "cancelled" : null)
                : null;
            const actionLabel = nextStatus === "accepted" ? t.accept : nextStatus === "prepared" ? t.prepared : nextStatus === "shipped" ? t.ship : nextStatus === "completed" ? t.received : t.cancel;

            return (
              <article className="order-card" key={order.id}>
                <div className="order-card__top"><strong>{order.product_name}</strong><span className={`order-status order-status--${order.status}`}>{statusLabels[order.status] ?? order.status}</span></div>
                <div className="order-card__meta"><span>{t.quantity}: {order.quantity}</span><strong>{new Intl.NumberFormat("en-US").format(Number(order.price)).replaceAll(",", " ")} сомонӣ</strong></div>
                <small>{t.order}: {order.id.slice(0, 8)} · {new Date(order.created_at).toLocaleDateString(ru ? "ru-RU" : "tg-TJ")}</small>
                {isSeller ? <div className="order-private-details"><span>{t.address}: {order.shipping_address ?? "—"}</span><span>{t.phone}: {order.buyer_phone ?? "—"}</span></div> : null}
                {nextStatus ? (
                  <form action={updateOrderStatus} className="order-status-action">
                    <input type="hidden" name="orderId" value={order.id} />
                    <input type="hidden" name="status" value={nextStatus} />
                    <button className="button button--gold" type="submit">{actionLabel}</button>
                  </form>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state"><span>📦</span><h2>{t.empty}</h2><p>{t.emptyText}</p><Link className="button button--green" href={`/catalog${suffix}`}>{t.catalog} →</Link></div>
      )}
    </InnerPage>
  );
}
