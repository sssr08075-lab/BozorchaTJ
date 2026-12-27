import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

export default function AuthPage() {
  return (
    <InnerPage title="Даромадан ё сабти ном" description="Барои идора кардани фармоиш ва мағозаи худ аккаунт созед." active="/profile">
      <div className="auth-panel">
        <div className="auth-panel__mark">🇹🇯</div>
        <h2>Ба BOZORCHA TJ хуш омадед</h2>
        <p>Воридшавӣ бо Google ва тасдиқи почтаи электронӣ дар марҳилаи пайвасти Supabase Auth сохта мешавад. Ҳоло ин экран танҳо омодасозии интерфейс аст.</p>
        <Link className="button button--green" href="/profile">Бозгашт ба профил</Link>
      </div>
    </InnerPage>
  );
}
