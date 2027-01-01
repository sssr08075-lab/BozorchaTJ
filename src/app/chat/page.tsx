import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { getMyChats } from "@/lib/marketplace/chats";

export default async function ChatPage() {
  const result = await getMyChats();

  return (
    <InnerPage title="Чатҳо" description="Бо фурӯшандагон дар бораи маҳсулот ва фармоиш суҳбат кунед." active="/sales">
      {result === null ? (
        <div className="empty-state"><span>🔐</span><h2>Аввал ворид шавед</h2><p>Барои дидани чатҳо ба аккаунти худ ворид шавед.</p><Link className="button button--green" href="/auth">Даромадан →</Link></div>
      ) : result.chats.length ? (
        <div className="chat-list">
          {result.chats.map((chat) => (
            <Link className="chat-list__item" href={`/chat/${chat.id}`} key={chat.id}>
              <span className="chat-list__avatar">💬</span>
              <span className="chat-list__body"><strong>{chat.storeName}</strong><small>{chat.productName}</small><span>{chat.lastMessage}</span></span>
              <b>→</b>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state"><span>💬</span><h2>Чатҳои шумо</h2><p>Барои оғоз кардан маҳсулотро интихоб кунед ва ба фурӯшанда паём фиристед.</p><Link className="button button--green" href="/catalog">Ҷустуҷӯи маҳсулот →</Link></div>
      )}
    </InnerPage>
  );
}
