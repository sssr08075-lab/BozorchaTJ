import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getMyOrders } from "@/lib/marketplace/orders";
import { updateOrderStatus } from "@/app/orders/actions";

const statusLabels: Record<string, string> = {
  new: "Нав",
  accepted: "Қабул шуд",
  prepared: "Омода мешавад",
  shipped: "Фиристода шуд",
  completed: "Анҷом ёфт",
  cancelled: "Бекор шуд",
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ placed?: string; updated?: string; statusError?: string }>;
}) {
  const [result, params] = await Promise.all([getMyOrders(), searchParams]);

  return (
    <InnerPage title="Фармоишҳо" description="Ҳолати фармоишҳо ва таърихи харидҳои худро пайгирӣ кунед." active="/orders">
      {result === null ? (
        <div className="empty-state"><span>🔐</span><h2>Аввал ворид шавед</h2><p>Барои дидани фармоишҳои шахсӣ ба аккаунти худ ворид шавед.</p><Link className="button button--green" href="/auth">Даромадан →</Link></div>
      ) : result.orders.length ? (
        <div className="orders-list">
          {params.placed ? <p className="success-note" role="status">Фармоиш қабул шуд. Фурӯшанда бо шумо тамос мегирад.</p> : null}
          {params.updated ? <p className="success-note" role="status">Ҳолати фармоиш нав карда шуд.</p> : null}
          {params.statusError ? <p className="form-error" role="alert">Ин тағйири ҳолат иҷозат дода нашуд.</p> : null}
          {result.orders.map((order) => {
            const isBuyer = order.buyer_id === result.userId;
            const isSeller = order.seller_id === result.userId;
            const nextStatus = isBuyer
              ? (order.status === "new" ? "cancelled" : order.status === "shipped" ? "completed" : null)
              : isSeller
                ? ({ new: "accepted", accepted: "prepared", prepared: "shipped" } as Record<string, string>)[order.status] ?? (order.status === "new" ? "cancelled" : null)
                : null;

            return (
              <article className="order-card" key={order.id}>
                <div className="order-card__top"><strong>{order.product_name}</strong><span className={`order-status order-status--${order.status}`}>{statusLabels[order.status] ?? order.status}</span></div>
                <div className="order-card__meta"><span>Миқдор: {order.quantity}</span><strong>{new Intl.NumberFormat("en-US").format(Number(order.price)).replaceAll(",", " ")} сомонӣ</strong></div>
                <small>Фармоиш: {order.id.slice(0, 8)} · {new Date(order.created_at).toLocaleDateString("tg-TJ")}</small>
                {isSeller ? <div className="order-private-details"><span>Суроға: {order.shipping_address ?? "—"}</span><span>Телефон: {order.buyer_phone ?? "—"}</span></div> : null}
                {nextStatus ? (
                  <form action={updateOrderStatus} className="order-status-action">
                    <input type="hidden" name="orderId" value={order.id} />
                    <input type="hidden" name="status" value={nextStatus} />
                    <button className="button button--gold" type="submit">
                      {nextStatus === "accepted" ? "Қабул кардани фармоиш" : nextStatus === "prepared" ? "Омода шуд" : nextStatus === "shipped" ? "Фиристодан" : nextStatus === "completed" ? "Гирифтам" : "Бекор кардан"}
                    </button>
                  </form>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state"><span>📦</span><h2>Ҳоло фармоише нест</h2><p>Вақте ки маҳсулот фармоиш медиҳед, маълумоти он дар ҳамин ҷо пайдо мешавад.</p><Link className="button button--green" href="/catalog">Ба каталог гузаштан →</Link></div>
      )}
    </InnerPage>
  );
}
