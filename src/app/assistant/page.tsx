import { InnerPage } from "@/components/inner-page";

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  const ru = lang === "ru";
  const t = ru
    ? { title: "Помощник BOZORCHA", description: "Цифровой помощник маркетплейса", greeting: "Здравствуйте! Я помощник BOZORCHA TJ.", intro: "Помогу найти товары, разобраться с правилами маркетплейса и подскажу, как пользоваться приложением.", note: "Предварительная версия: подключение AI-модели и отправка сообщений будут активированы после настройки серверной части." }
    : { title: "Ёрдамчии BOZORCHA", description: "Ёрдамчии рақамии бозор", greeting: "Салом! Ман ёрдамчии BOZORCHA TJ ҳастам.", intro: "Метавонам дар ёфтани маҳсулот, фаҳмидани қоидаҳои бозор ва истифодаи барнома кӯмак кунам.", note: "Намоиши аввалия: пайвасти модели AI ва ирсоли паём баъди танзими серверӣ фаъол карда мешавад." };
  return (
    <InnerPage title={t.title} description={t.description} active="/assistant">
      <section className="assistant-panel">
        <div className="assistant-panel__avatar">✧</div>
        <h2>{t.greeting}</h2>
        <p>{t.intro}</p>
        <p className="sample-note">{t.note}</p>
      </section>
    </InnerPage>
  );
}
