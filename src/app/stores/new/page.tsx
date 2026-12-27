import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { StoreRegistrationForm } from "@/components/store-registration-form";
import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export default async function NewStorePage() {
  let signedIn = false;

  if (hasSupabasePublicEnv()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    signedIn = !error && typeof data?.claims?.sub === "string";
  }

  return (
    <InnerPage title="Кушодани мағоза" description="Мағозаи худро дар BOZORCHA TJ ба харидорон муаррифӣ кунед." active="/sales">
      {signedIn ? (
        <div className="store-form-panel">
          <h2>Маълумоти мағоза</h2>
          <p>Маълумот ва акси мағозаро ворид кунед. Пас аз санҷиши администратор саҳифа фаъол мешавад.</p>
          <StoreRegistrationForm />
        </div>
      ) : (
        <div className="empty-state"><span>🔐</span><h2>Аввал ворид шавед</h2><p>Барои сабти мағоза бояд аккаунти тасдиқшуда дошта бошед.</p><Link className="button button--green" href="/auth">Даромадан →</Link></div>
      )}
    </InnerPage>
  );
}
