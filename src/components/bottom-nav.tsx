"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const items = [
  { href: "/", tj: "Асосӣ", ru: "Главная", icon: "⌂" },
  { href: "/catalog", tj: "Ҷустуҷӯ", ru: "Поиск", icon: "⌕" },
  { href: "/assistant", tj: "Ёрдамчӣ", ru: "AI-помощник", icon: "✧" },
  { href: "/cart", tj: "Сабад", ru: "Корзина", icon: "▱" },
  { href: "/profile", tj: "Профил", ru: "Профиль", icon: "◉" },
];

export function BottomNav({ active = "/" }: { active?: string }) {
  const [language, setLanguage] = useState<"tg" | "ru">("tg");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setLanguage(params.get("lang") === "ru" ? "ru" : "tg");
  }, []);

  function toggleLanguage() {
    const params = new URLSearchParams(window.location.search);
    const nextLanguage = language === "tg" ? "ru" : "tg";
    if (nextLanguage === "ru") params.set("lang", "ru");
    else params.delete("lang");
    const query = params.toString();
    window.location.assign(`${window.location.pathname}${query ? `?${query}` : ""}`);
  }

  return (
    <>
      <nav className="bottom-nav" aria-label={language === "tg" ? "Менюи асосӣ" : "Главная навигация"}>
        {items.map((item) => {
          const selected = active === item.href || (item.href !== "/" && active.startsWith(item.href));
          const href = language === "ru" ? `${item.href}?lang=ru` : item.href;
          return (
            <Link aria-current={selected ? "page" : undefined} className={selected ? "bottom-nav__item is-active" : "bottom-nav__item"} href={href} key={item.href}>
              <span aria-hidden="true" className="bottom-nav__icon">{item.icon}</span>
              <span className="bottom-nav__label">{language === "tg" ? item.tj : item.ru}</span>
            </Link>
          );
        })}
      </nav>
      <button className="language-switch" type="button" onClick={toggleLanguage} aria-label={language === "tg" ? "Переключить на русский" : "Ба тоҷикӣ гузаштан"}>
        {language === "tg" ? "Тоҷикӣ · RU" : "Русский · TJ"}
      </button>
    </>
  );
}
