import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { ChatComposer } from "@/components/chat-composer";
import { getChatById } from "@/lib/marketplace/chats";

export default async function ChatDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chat = await getChatById(id);

  return (
    <InnerPage title={chat?.storeName ?? "Чат"} description={chat ? `Маҳсулот: ${chat.productName}` : "Суҳбати хусусӣ бо фурӯшанда."} active="/sales">
      {chat ? (
        <section className="chat-thread">
          <div className="chat-thread__header"><Link href="/chat">← Ба ҳамаи чатҳо</Link><span>{chat.productName}</span></div>
          <div className="chat-thread__messages">
            {chat.messages.map((message) => (
              <div className={message.sender_id === chat.userId ? "chat-bubble chat-bubble--mine" : "chat-bubble"} key={message.id}>
                <p>{message.message}</p>
                <small>{new Date(message.created_at).toLocaleString("tg-TJ")}</small>
              </div>
            ))}
          </div>
          <ChatComposer chatId={chat.id} storeId={chat.store_id} productId={chat.product_id} isSeller={chat.isSeller} />
        </section>
      ) : (
        <div className="empty-state"><span>🔒</span><h2>Чат дастрас нест</h2><p>Шояд шумо ба ин суҳбат иҷозат надоред ё он вуҷуд надорад.</p><Link className="button button--green" href="/chat">Ба чатҳо баргаштан →</Link></div>
      )}
    </InnerPage>
  );
}
