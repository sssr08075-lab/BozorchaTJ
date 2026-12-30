"use client";

import Link from "next/link";
import { MarketplaceMenu } from "@/components/marketplace-menu";

export function MarketplaceTopBar() {
  return (
    <header className="site-header site-header--global">
      <div className="site-header__top">
        <MarketplaceMenu />
        <Link className="brand" href="/" aria-label="BOZORCHA TJ — саҳифаи асосӣ">
          <span className="brand__mark" aria-hidden="true">🛍️</span>
          <span><strong>BOZORCHA <em>TJ</em></strong><small>Бозори онлайни Тоҷикистон</small></span>
        </Link>
        <div className="header-actions">
          <span className="header-flag" aria-label="Парчами Тоҷикистон">🇹🇯</span>
          <Link className="icon-button" href="/settings" aria-label="Танзимот">⚙</Link>
          <Link className="icon-button notification" href="/notifications" aria-label="Огоҳиномаҳо">♧</Link>
        </div>
      </div>
      <div className="flag-ribbon"><span>✦</span><b>Бозори Тоҷикистон — ҳама чиз дар як ҷо</b><span>✦</span></div>
      <form action="/catalog" className="search-bar">
        <span aria-hidden="true">⌕</span>
        <input aria-label="Ҷустуҷӯ дар бозор" name="q" placeholder="Ҷустуҷӯ дар бозор..." />
        <button aria-label="Ҷустуҷӯ" type="submit">⌕</button>
      </form>
    </header>
  );
}
