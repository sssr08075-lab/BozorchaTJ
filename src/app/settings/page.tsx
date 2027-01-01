import { InnerPage } from "@/components/inner-page";

export default function SettingsPage() {
  return (
    <InnerPage title="Танзимот" description="Забон, огоҳинома ва амнияти аккаунтро танзим кунед." active="/profile">
      <div className="link-list"><div><span>🌐</span><strong>Забон</strong><b>Тоҷикӣ</b></div><div><span>🔔</span><strong>Огоҳиномаҳо</strong><b>Фаъол</b></div><div><span>🔒</span><strong>Амният ва махфият</strong><b>→</b></div></div>
      <p className="sample-note">Ин танзимот ҳоло намоишӣ мебошанд; пас аз пайвасти аккаунт ба маълумоти воқеӣ пайваст мешаванд.</p>
    </InnerPage>
  );
}
