import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

export default function ChatPage() {
  return (
    <InnerPage title="Чатҳо" description="Бо фурӯшандагон дар бораи маҳсулот ва фармоиш суҳбат кунед." active="/sales">
      <div className="empty-state"><span>💬</span><h2>Чатҳои шумо</h2><p>Барои оғоз кардан маҳсулотро интихоб кунед ва ба фурӯшанда паём фиристед.</p><Link className="button button--green" href="/catalog">Ҷустуҷӯи маҳсулот →</Link></div>
    </InnerPage>
  );
}
