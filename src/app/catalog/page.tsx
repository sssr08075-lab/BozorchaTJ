import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { ProductCard } from "@/components/product-card";
import { getLatestProducts } from "@/lib/marketplace/products";

const categories = [
  { tj: "Телефон ва техника", ru: "Телефоны и техника", icon: "📱", key: "phones" },
  { tj: "Либос ва пойафзол", ru: "Одежда и обувь", icon: "👕", key: "clothes" },
  { tj: "Хона ва мебел", ru: "Дом и мебель", icon: "🏠", key: "home" },
  { tj: "Мошин ва нақлиёт", ru: "Авто и транспорт", icon: "🚗", key: "cars" },
  { tj: "Тӯҳфаҳо", ru: "Подарки", icon: "🎁", key: "gifts" },
  { tj: "Асбобҳо", ru: "Инструменты", icon: "🛠️", key: "tools" },
  { tj: "Китоб ва канселярия", ru: "Книги и канцелярия", icon: "📚", key: "books" },
  { tj: "Ҳайвонот ва кишоварзӣ", ru: "Животные и сельское хозяйство", icon: "🐄", key: "animals" },
];

const categoryMap: Record<string, string> = {
  phones: "Электроника",
  laptops: "Электроника",
  clothes: "Либос",
  home: "Хона ва боғ",
  cars: "Мошин ва нақлиёт",
  gifts: "Тӯҳфаҳо",
  furniture: "Мебел",
  tools: "Асбобҳо",
  books: "Китоб ва канселярия",
  animals: "Ҳайвонот ва кишоварзӣ",
  "Телефон ва техника": "Электроника",
  "Либос ва пойафзол": "Либос",
  "Хона ва мебел": "Хона ва боғ",
  "Асбобҳо": "Сохтмон",
};

function validPrice(value?: string) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; minPrice?: string; maxPrice?: string; sort?: string; lang?: string }>;
}) {
  const params = await searchParams;
  const { q, category } = params;
  const isRussian = params.lang === "ru";
  const selectedCategory = category ? categoryMap[category] ?? category : undefined;
  const minPrice = validPrice(params.minPrice);
  const maxPrice = validPrice(params.maxPrice);
  const sort = params.sort === "price-asc" || params.sort === "price-desc" ? params.sort : "newest";
  const products = await getLatestProducts({ q, category: selectedCategory, minPrice, maxPrice, sort });
  const text = isRussian
    ? { title: "Каталог", description: "Выберите категорию и найдите нужный товар.", search: "Поиск товаров", placeholder: "Введите название товара...", apply: "Найти", categories: "Категории", results: "Найдено", products: "Товары", empty: "Товары не найдены", emptyDescription: "Попробуйте изменить запрос или диапазон цены.", all: "Все категории", min: "Цена от", max: "Цена до", sort: "Сортировка", newest: "Сначала новые", low: "Сначала дешевле", high: "Сначала дороже", reset: "Сбросить фильтры" }
    : { title: "Каталог", description: "Категорияи лозимиро интихоб кунед ва маҳсулотро пайдо намоед.", search: "Ҷустуҷӯи маҳсулот", placeholder: "Номи маҳсулотро нависед...", apply: "Ҷустуҷӯ", categories: "Категорияҳо", results: "натиҷа", products: "Маҳсулот", empty: "Маҳсулот ёфт нашуд", emptyDescription: "Дархост ё ҳудуди нархро тағйир дода, аз нав кӯшиш кунед.", all: "Ҳамаи категорияҳо", min: "Нарх аз", max: "Нарх то", sort: "Тартиб", newest: "Аввал навтарин", low: "Аввал арзонтарин", high: "Аввал қиматтарин", reset: "Пок кардани филтрҳо" };

  return (
    <InnerPage title={text.title} description={text.description} active="/catalog">
      <section className="catalog-tools">
        <form action="/catalog" className="catalog-search">
          <label htmlFor="catalog-q">{text.search}</label>
          <div className="catalog-search__row">
            <input id="catalog-q" name="q" defaultValue={q ?? ""} placeholder={text.placeholder} />
            <button type="submit">{text.apply}</button>
          </div>
          {params.lang ? <input type="hidden" name="lang" value={params.lang} /> : null}
        </form>
        <div className="catalog-category-block">
          <div className="catalog-tools__heading"><strong>{text.categories}</strong><Link href={isRussian ? "/catalog?lang=ru" : "/catalog"}>{text.all}</Link></div>
          <div className="inner-category-grid">
            {categories.map((item) => (
              <Link href={`/catalog?category=${item.key}${isRussian ? "&lang=ru" : ""}`} className={category === item.key ? "inner-category is-selected" : "inner-category"} key={item.key}>
                <span>{item.icon}</span><strong>{isRussian ? item.ru : item.tj}</strong><small>{isRussian ? "Открыть товары →" : "Дидани маҳсулот →"}</small>
              </Link>
            ))}
          </div>
        </div>
        <form action="/catalog" className="catalog-filter-form">
          {q ? <input type="hidden" name="q" value={q} /> : null}
          {category ? <input type="hidden" name="category" value={category} /> : null}
          {params.lang ? <input type="hidden" name="lang" value={params.lang} /> : null}
          <label><span>{text.min}</span><input name="minPrice" type="number" min="0" step="1" defaultValue={params.minPrice ?? ""} placeholder="0" /></label>
          <label><span>{text.max}</span><input name="maxPrice" type="number" min="0" step="1" defaultValue={params.maxPrice ?? ""} placeholder="∞" /></label>
          <label className="catalog-sort"><span>{text.sort}</span><select name="sort" defaultValue={sort}><option value="newest">{text.newest}</option><option value="price-asc">{text.low}</option><option value="price-desc">{text.high}</option></select></label>
          <button type="submit">{text.apply}</button>
          <Link href={isRussian ? "/catalog?lang=ru" : "/catalog"}>{text.reset}</Link>
        </form>
      </section>
      <div className="catalog-results">
        <div className="section-heading"><div><span className="section-heading__symbol">✦</span><h2>{text.products}</h2></div><span className="filter-note">{products.length} {text.results}</span></div>
        {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-state"><span>🔎</span><h2>{text.empty}</h2><p>{text.emptyDescription}</p></div>}
      </div>
    </InnerPage>
  );
}
