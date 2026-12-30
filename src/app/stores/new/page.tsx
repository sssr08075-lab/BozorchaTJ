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
    <InnerPage title="Дархости фурӯшанда" description="Барои гирифтани иҷозати фурӯш дар BOZORCHA TJ дархост фиристед." active="/sales">
      {signedIn ? (
        <div className="store-form-panel">
          <h2>Маълумоти шахсӣ ва фаъолияти шумо</h2>
          <p>Дархост мустақиман ба Owner меравад. Пас аз тасдиқ, дастрасии фурӯшанда фаъол мешавад.</p>
          <StoreRegistrationForm />
        </div>
      ) : (
        <div className="empty-state"><span>🔐</span><h2>Аввал бо Google ворид шавед</h2><p>Барои фиристодани дархости фурӯшанда аккаунти Google лозим аст.</p><Link className="button button--green" href="/auth?next=%2Fstores%2Fnew">Идома бо Google →</Link></div>
      )}
    </InnerPage>
  );
}
