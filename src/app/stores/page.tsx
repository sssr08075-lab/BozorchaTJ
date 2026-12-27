import { InnerPage } from "@/components/inner-page";

export default function StoresPage() {
  return (
    <InnerPage title="Мағозаҳо" description="Мағозаҳо ва фурӯшандагони бозори Тоҷикистон." active="/sales">
      <div className="empty-state"><span>🏪</span><h2>Мағозаҳо бор мешаванд</h2><p>Пас аз пайваст шудани Supabase, мағозаҳои фаъол дар ин ҷо намоиш дода мешаванд.</p></div>
    </InnerPage>
  );
}
