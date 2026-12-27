import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { ProductCard } from "@/components/product-card";
import { getLatestProducts } from "@/lib/marketplace/products";

const categories = ["Телефон ва техника", "Либос ва пойафзол", "Хона ва мебел", "Мошин ва нақлиёт", "Тӯҳфаҳо", "Асбобҳо", "Китоб ва канселярия", "Ҳайвонот ва кишоварзӣ"];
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

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category } = await searchParams;
  const selectedCategory = category ? categoryMap[category] ?? category : undefined;
  const products = await getLatestProducts({ q, category: selectedCategory });

  return (
    <InnerPage title="Каталог" description="Категорияи лозимиро интихоб кунед ва маҳсулотро пайдо намоед." active="/catalog">
      <form action="/catalog" className="inner-search">
        <input name="q" defaultValue={q ?? ""} placeholder="Номи маҳсулотро нависед..." aria-label="Ҷустуҷӯи маҳсулот" />
        {category ? <input type="hidden" name="category" value={category} /> : null}
        <button type="submit">Ҷустуҷӯ</button>
      </form>
      <div className="inner-category-grid">{categories.map((name, index) => <Link href={`/catalog?category=${encodeURIComponent(name)}`} className="inner-category" key={name}><span>{["📱","👕","🏠","🚗","🎁","🛠️","📚","🐄"][index]}</span><strong>{name}</strong><small>Дидани маҳсулот →</small></Link>)}</div>
      <div className="catalog-results">
        <div className="section-heading"><div><span className="section-heading__symbol">✦</span><h2>{q ? `Натиҷаи ҷустуҷӯ: ${q}` : "Маҳсулот"}</h2></div><span className="filter-note">{products.length} натиҷа</span></div>
        {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-state"><span>🔎</span><h2>Маҳсулот ёфт нашуд</h2><p>Баъди танзими пайвасти Supabase маҳсулоти мувофиқ дар ин ҷо пайдо мешавад.</p></div>}
      </div>
    </InnerPage>
  );
}
