import Link from "next/link";

const items = [
  { href: "/", label: "Асосӣ", icon: "⌂" },
  { href: "/catalog", label: "Каталог", icon: "▦" },
  { href: "/sales", label: "Фурӯш+Чат", icon: "▤" },
  { href: "/orders", label: "Фармоишҳо", icon: "▣" },
  { href: "/profile", label: "Профил аккаунт", icon: "●" },
];

export function BottomNav({ active = "/" }: { active?: string }) {
  return (
    <nav className="bottom-nav" aria-label="Менюи асосӣ">
      {items.map((item) => {
        const selected = active === item.href;
        return (
          <Link
            aria-current={selected ? "page" : undefined}
            className={selected ? "bottom-nav__item is-active" : "bottom-nav__item"}
            href={item.href}
            key={item.href}
          >
            <span aria-hidden="true" className="bottom-nav__icon">{item.icon}</span>
            <span className="bottom-nav__label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
