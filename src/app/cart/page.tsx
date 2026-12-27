import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

export default async function CartPage({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  const { add } = await searchParams;
  return (
    <InnerPage title="Сабад" description="Маҳсулотеро, ки барои харид интихоб кардед, бинед." active="/catalog">
      <div className="empty-state"><span>🛒</span><h2>{add ? "Маҳсулот интихоб шуд" : "Сабад холӣ аст"}</h2><p>{add ? "Ин маҳсулоти намунавӣ аст. Сабади воқеӣ баъди пайвасти аккаунт ва база фаъол мешавад." : "Аввал маҳсулотро аз каталог интихоб кунед."}</p><Link className="button button--green" href="/catalog">Ба каталог гузаштан →</Link></div>
    </InnerPage>
  );
}
