import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getMyOrders } from "@/lib/marketplace/orders";

const statusLabels: Record<string, string> = {
  new: "Нав",
  accepted: "Қабул шуд",
  prepared: "Омода мешавад",
  shipped: "Фиристода шуд",
  completed: "Анҷом ёфт",
  cancelled: "Бекор шуд",
};

export default async function OrdersPage() {
  const orders = await getMyOrders();

  return (
    <InnerPage title="Фармоишҳо" description="Ҳолати фармоишҳо ва таърихи харидҳои худро пайгирӣ кунед." active="/orders">
      {orders === null ? (
        <div className="empty-state"><span>🔐</span><h2>Аввал ворид шавед</h2><p>Барои дидани фармоишҳои шахсӣ ба аккаунти худ ворид шавед.</p><Link className="button button--green" href="/auth">Даромадан →</Link></div>
      ) : orders.length ? (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card__top"><strong>{order.product_name}</strong><span className={`order-status order-status--${order.status}`}>{statusLabels[order.status] ?? order.status}</span></div>
              <div className="order-card__meta"><span>Миқдор: {order.quantity}</span><strong>{new Intl.NumberFormat("en-US").format(Number(order.price)).replaceAll(",", " ")} сомонӣ</strong></div>
              <small>Фармоиш: {order.id.slice(0, 8)} · {new Date(order.created_at).toLocaleDateString("tg-TJ")}</small>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state"><span>📦</span><h2>Ҳоло фармоише нест</h2><p>Вақте ки маҳсулот фармоиш медиҳед, маълумоти он дар ҳамин ҷо пайдо мешавад.</p><Link className="button button--green" href="/catalog">Ба каталог гузаштан →</Link></div>
      )}
    </InnerPage>
  );
}
