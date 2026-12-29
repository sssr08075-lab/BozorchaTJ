"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, type ReactNode, useEffect, useState } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setLoading(false);
    setMenuOpen(false);
  }, [pathname]);

  function handleNavigation(event: MouseEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    const anchor = target.closest("a");
    if (!anchor || anchor.target === "_blank" || anchor.origin !== window.location.origin) return;
    const next = new URL(anchor.href);
    const current = new URL(window.location.href);
    if (next.pathname !== current.pathname || next.search !== current.search) setLoading(true);
    setMenuOpen(false);
  }

  return (
    <div className="app-frame" onClick={handleNavigation}>
      <header className="app-topbar">
        <button className="app-menu-button" type="button" aria-label="Кушодани категорияҳо" aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>
          <span /><span /><span />
        </button>
        <Link className="app-topbar-brand" href="/">
          <span className="app-brand-mark">Б</span>
          <span><strong>BOZORCHA <i>TJ</i></strong><small>Бозори онлайни Тоҷикистон</small></span>
        </Link>
        <div className="app-topbar-actions">
          <span className="app-flag" aria-label="Тоҷикистон">🇹🇯</span>
          <Link className="app-settings-button" href="/settings" aria-label="Танзимот">⚙</Link>
        </div>
        <span className={loading ? "route-loader is-visible" : "route-loader"} role="status" aria-label="Саҳифа бор шуда истодааст"} />
      </header>
      {menuOpen ? (
        <div className="category-drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <nav className="category-drawer" aria-label="Категорияҳо" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-heading"><strong>Категорияҳо</strong><button type="button" onClick={() => setMenuOpen(false)} aria-label="Пӯшидан">×</button></div>
            {[
              ["📱", "Телефон ва техника", "/catalog?category=phones"],
              ["👕", "Либос ва пойафзол", "/catalog?category=clothes"],
              ["🏠", "Хона ва мебел", "/catalog?category=home"],
              ["🚗", "Мошин ва нақлиёт", "/catalog?category=cars"],
              ["🎁", "Тӯҳфаҳо", "/catalog?category=gifts"],
              ["🛠️", "Асбобҳо", "/catalog?category=tools"],
              ["📚", "Китоб ва канселярия", "/catalog?category=books"],
              ["🌱", "Ҳайвонот ва кишоварзӣ", "/catalog?category=animals"],
            ].map(([icon, label, href]) => <Link className="drawer-link" href={href} key={href}><span>{icon}</span>{label}<b>›</b></Link>)}
          </nav>
        </div>
      ) : null}
      <div className="app-content">{children}</div>
    </div>
  );
}
