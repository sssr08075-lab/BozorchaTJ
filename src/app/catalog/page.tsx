import Link from "next/link";
import { InnerPage } from "@/components/inner-page";

const categories = ["Телефон ва техника", "Либос ва пойафзол", "Хона ва мебел", "Мошин ва нақлиёт", "Тӯҳфаҳо", "Асбобҳо", "Китоб ва канселярия", "Ҳайвонот ва кишоварзӣ"];

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category } = await searchParams;
  return (
    <InnerPage title="Каталог" description="Категорияи лозимиро интихоб кунед ва маҳсулотро пайдо намоед." active="/catalog">
      <form action="/catalog" className="inner-search"><input name="q" defaultValue={q ?? ""} placeholder="Номи маҳсулотро нависед..." aria-label="Ҷустуҷӯи маҳсулот" /><button type="submit">Ҷустуҷӯ</button></form>
      {category ? <p className="filter-note">Филтри интихобшуда: {category}</p> : null}
      {q ? <p className="filter-note">Натиҷа барои ҷустуҷӯи «{q}» баъди пайвасти база нишон дода мешавад.</p> : null}
      <div className="inner-category-grid">{categories.map((name, index) => <Link href={`/catalog?category=${encodeURIComponent(name)}`} className="inner-category" key={name}><span>{["📱","👕","🏠","🚗","🎁","🛠️","📚","🐄"][index]}</span><strong>{name}</strong><small>Дидани маҳсулот →</small></Link>)}</div>
    </InnerPage>
  );
}
