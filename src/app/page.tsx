import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";
import { MarketplaceMenu } from "@/components/marketplace-menu";
import { ProductCard, type ProductCardData } from "@/components/product-card";
import { getLatestProducts } from "@/lib/marketplace/products";

const categories = [
  { label: "Телефон", icon: "📱", href: "/catalog?category=phones" },
  { label: "Лаптоп", icon: "💻", href: "/catalog?category=laptops" },
  { label: "Либос", icon: "👕", href: "/catalog?category=clothes" },
  { label: "Хона", icon: "🏠", href: "/catalog?category=home" },
  { label: "Мошин", icon: "🚙", href: "/catalog?category=cars" },
  { label: "Тӯҳфа", icon: "🎁", href: "/catalog?category=gifts" },
  { label: "Мебел", icon: "🛋️", href: "/catalog?category=furniture" },
  { label: "Асбобҳо", icon: "🛠️", href: "/catalog?category=tools" },
  { label: "Китоб ва канселярия", icon: "📚", href: "/catalog?category=books" },
  { label: "Ҳайвонот ва кишоварзӣ", icon: "🐄", href: "/catalog?category=animals" },
];

const demoProducts: ProductCardData[] = [
  { id: "sample-phone", title: "iPhone 16", price: "12 999", badge: "ТОП", art: "📱", tone: "violet" },
  { id: "sample-shoes", title: "Nike Air Max", price: "899", badge: "АКСИЯ", art: "👟", tone: "slate" },
  { id: "sample-appliance", title: "Аэрогрил", price: "699", badge: "−30%", art: "♨️", tone: "blue" },
];

export default async function HomePage() {
  const liveProducts = await getLatestProducts();
  const visibleProducts = liveProducts.length ? liveProducts : demoProducts;

  return (
    <main className="market-shell">
      <header className="site-header">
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

      <div className="home-layout">
        <section className="home-main">
          <section className="hero-banner">
            <div className="hero-banner__ornament" aria-hidden="true">✺</div>
            <div className="hero-banner__copy">
              <span className="eyebrow">BOZORCHA TJ — АКСИЯИ МАХСУС</span>
              <h1>Аксияи махсус<br />то <strong>50% тахфиф!</strong></h1>
              <p>Маҳсулоти дилхоҳатонро бо нархи мувофиқ аз фурӯшандагони Тоҷикистон пайдо кунед.</p>
              <Link className="button button--gold" href="/catalog?filter=sale">Харид кунед <span>→</span></Link>
            </div>
            <div className="hero-banner__art" aria-hidden="true">
              <span className="hero-banner__flag">🛍️</span>
              <span className="hero-banner__crown">🎁</span>
              <span className="hero-banner__mountain">🎀</span>
            </div>
          </section>

          <section className="category-section">
            <div className="section-heading"><div><span className="section-heading__symbol">✦</span><h2>Категорияҳо</h2></div><Link href="/catalog">Ҳама →</Link></div>
            <div className="category-grid">
              {categories.map((category) => (
                <Link className="category-tile" href={category.href} key={category.label}>
                  <span className="category-tile__icon" aria-hidden="true">{category.icon}</span>
                  <span>{category.label}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="products-section">
            <div className="section-heading"><div><span className="section-heading__symbol">✹</span><h2>Маҳсулоти нав</h2></div><Link href="/catalog?sort=newest">Ҳама →</Link></div>
            <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
            <p className="sample-note">{liveProducts.length ? "Маҳсулот аз Supabase бор карда шуд. Маълумоти ҳозираи база намунавӣ аст." : "Намунаҳои намоишӣ. Барои бор кардани маҳсулоти воқеӣ, танзимоти Supabase-ро дар муҳити сайт ворид кунед."}</p>
          </section>

          <section className="promo-strip">
            <div className="promo-strip__gift" aria-hidden="true">🎁</div>
            <div><span>Аксияи махсус</span><strong>То 50% тахфиф</strong><small>Пешниҳодҳои ҷолибро аз даст надиҳед.</small></div>
            <Link className="button button--light" href="/catalog?filter=sale">Бештар →</Link>
          </section>
        </section>

        <aside className="home-aside">
          <section className="aside-card aside-card--chat">
            <span className="aside-card__icon aside-card__icon--person" aria-hidden="true">🧑🏻‍💼</span>
            <h2>Фармоиш бо чат</h2>
            <p>Савол диҳед ва фармоишро мустақиман бо фурӯшанда мувофиқа кунед.</p>
            <Link className="button button--green" href="/chat">Ба чат даромадан →</Link>
          </section>
          <section className="aside-card aside-card--delivery">
            <span className="aside-card__icon aside-card__icon--delivery" aria-hidden="true">🚚</span>
            <h2>Доставка дар тамоми Тоҷикистон</h2>
            <p>Шартҳои расониданро бо фурӯшанда мувофиқа кунед.</p>
            <Link className="text-link" href="/delivery">Маълумоти бештар →</Link>
          </section>
          <section className="aside-card aside-card--ornament">
            <span aria-hidden="true">❖</span>
            <strong>Бо BOZORCHA TJ хариди осонтар!</strong>
            <span aria-hidden="true">❖</span>
          </section>
        </aside>
      </div>
      <BottomNav active="/" />
    </main>
  );
}
