import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { ChatComposer } from "@/components/chat-composer";
import { getProductById } from "@/lib/marketplace/products";
import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export default async function StartChatPage({ searchParams }: { searchParams: Promise<{ productId?: string; storeId?: string }> }) {
  const { productId, storeId } = await searchParams;
  const product = productId ? await getProductById(productId) : null;
  let signedIn = false;

  if (hasSupabasePublicEnv()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    signedIn = !error && typeof data?.claims?.sub === "string";
  }

  const validTarget = product && storeId && product.store_id === storeId;

  return (
    <InnerPage title="Паём ба фурӯшанда" description={product ? product.name : "Суҳбатро дар бораи маҳсулоти интихобшуда оғоз кунед."} active="/sales">
      {!signedIn ? (
        <div className="empty-state"><span>🔐</span><h2>Аввал ворид шавед</h2><p>Барои навиштан ба фурӯшанда бояд аккаунти худро тасдиқ кунед.</p><Link className="button button--green" href="/auth">Даромадан →</Link></div>
      ) : validTarget ? (
        <div className="chat-start-panel">
          <p>Паёми аввалро нависед. Суҳбат ба мағозаи <strong>{product.storeName}</strong> вобаста мешавад.</p>
          <ChatComposer chatId="" storeId={product.store_id} productId={product.id} isSeller={false} />
        </div>
      ) : (
        <div className="empty-state"><span>⚠️</span><h2>Маҳсулот ёфт нашуд</h2><p>Аз саҳифаи маҳсулоти фаъол ба фурӯшанда паём фиристед.</p><Link className="button button--green" href="/catalog">Ба каталог гузаштан →</Link></div>
      )}
    </InnerPage>
  );
}
