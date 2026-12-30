import { InnerPage } from "@/components/inner-page";
import { AuthForm } from "@/components/auth-form";

export default function AuthPage() {
  return (
    <InnerPage title="Даромадан ё сабти ном" description="Бо аккаунти Google ба BOZORCHA TJ ворид шавед." active="/profile">
      <div className="auth-panel">
        <div className="auth-panel__mark">🇹🇯</div>
        <h2>Ба BOZORCHA TJ хуш омадед</h2>
        <p>Барои ҳифзи аккаунт, воридшавӣ танҳо тавассути Google анҷом дода мешавад.</p>
        <AuthForm />
      </div>
    </InnerPage>
  );
}
