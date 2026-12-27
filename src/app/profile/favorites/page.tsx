import { InnerPage } from "@/components/inner-page";

export default function FavoritesPage() {
  return (
    <InnerPage title="Дӯстдоштаҳо" description="Маҳсулоте, ки нигоҳ доштаед, дар ҳамин ҷо ҷамъ мешавад." active="/profile">
      <div className="empty-state"><span>♡</span><h2>Ҳоло маҳсулоти дӯстдошта нест</h2><p>Дар саҳифаи маҳсулот тугмаи дӯстдоштаро пахш кунед, то онро ба ин рӯйхат илова намоед.</p></div>
    </InnerPage>
  );
}
