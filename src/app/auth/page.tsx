import { InnerPage } from "@/components/inner-page";
import { AuthForm } from "@/components/auth-form";

export default function AuthPage() {
  return (
    <InnerPage title="Даромадан ё сабти ном" description="Бо почтаи электронӣ ё Google ба аккаунти худ ворид шавед." active="/profile">
      <div className="auth-panel">
        <div className="auth-panel__mark">🇹🇯</div>
        <h2>Ба BOZORCHA TJ хуш омадед</h2>
        <p>Барои ҳифзи аккаунт рамзи якдафъаина ба почтаи электронии шумо фиристода мешавад.</p>
        <AuthForm />
      </div>
    </InnerPage>
  );
}
