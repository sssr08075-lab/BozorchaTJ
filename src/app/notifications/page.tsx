import { InnerPage } from "@/components/inner-page";

export default function NotificationsPage() {
  return (
    <InnerPage title="Огоҳиномаҳо" description="Навигариҳо ва огоҳиномаҳои аккаунти шумо." active="/profile">
      <div className="empty-state"><span>🔔</span><h2>Огоҳинома нест</h2><p>Вақте ки фармоиш ё паёми нав пайдо мешавад, огоҳинома дар ҳамин ҷо меояд.</p></div>
    </InnerPage>
  );
}
