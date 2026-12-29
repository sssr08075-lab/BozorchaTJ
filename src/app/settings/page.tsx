import { InnerPage } from "@/components/inner-page";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  const ru = lang === "ru";
  const t = ru
    ? { title: "Настройки", description: "Настройте язык, уведомления и безопасность аккаунта.", language: "Язык", languageValue: "Русский", notifications: "Уведомления", enabled: "Включены", security: "Безопасность и конфиденциальность", note: "Некоторые настройки пока являются информационными. Управление уведомлениями и параметрами безопасности будет подключено после настройки серверной части." }
    : { title: "Танзимот", description: "Забон, огоҳинома ва амнияти аккаунтро танзим кунед.", language: "Забон", languageValue: "Тоҷикӣ", notifications: "Огоҳиномаҳо", enabled: "Фаъол", security: "Амният ва махфият", note: "Баъзе танзимот ҳоло танҳо маълумотӣ мебошанд. Идоракунии огоҳиномаҳо ва амният баъди танзими қисми серверӣ пайваст карда мешавад." };
  return (
    <InnerPage title={t.title} description={t.description} active="/profile">
      <div className="link-list">
        <div><span>🌐</span><strong>{t.language}</strong><b>{t.languageValue}</b></div>
        <div><span>🔔</span><strong>{t.notifications}</strong><b>{t.enabled}</b></div>
        <div><span>🔒</span><strong>{t.security}</strong><b>→</b></div>
      </div>
      <p className="sample-note">{t.note}</p>
    </InnerPage>
  );
}
