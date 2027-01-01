import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
import { ProductCard } from "@/components/product-card";
import { getFavoriteIds } from "@/lib/marketplace/favorites";
import { getProductsByIds } from "@/lib/marketplace/products";
import { removeFromFavorites } from "@/app/profile/favorites/actions";

export default async function FavoritesPage() {
  const ids = await getFavoriteIds();
  const products = await getProductsByIds(ids);

  return (
    <InnerPage title="Дӯстдоштаҳо" description="Маҳсулоте, ки нигоҳ доштаед, дар ҳамин ҷо ҷамъ мешавад." active="/profile">
      {ids.length && products.length ? (
        <div className="favorites-grid">
          {products.map((product, index) => (
            <div className="favorite-product" key={product.id}>
              <ProductCard product={{
                id: product.id,
                title: product.name,
                price: new Intl.NumberFormat("en-US").format(Number(product.price)).replaceAll(",", " "),
                badge: "Дӯстдошта",
                art: "♡",
                tone: (["violet", "blue", "slate"] as const)[index % 3],
                imageUrl: product.photo_url,
              }} />
              <form action={removeFromFavorites}>
                <input name="productId" type="hidden" value={product.id} />
                <button className="favorite-remove" type="submit">Аз рӯйхат хориҷ кардан</button>
              </form>
            </div>
          ))}
        </div>
      ) : ids.length ? (
        <div className="empty-state"><span>♡</span><h2>Дӯстдоштаҳо нигоҳ дошта шуданд</h2><p>Маҳсулот дар ҳамин телефон сабт шудааст. Барои дидани акс ва нарх, пайвасти Supabase-ро фаъол кунед.</p><Link className="button button--green" href="/catalog">Ба каталог →</Link></div>
      ) : (
        <div className="empty-state"><span>♡</span><h2>Ҳоло маҳсулоти дӯстдошта нест</h2><p>Дар корти маҳсулот дилро пахш кунед, то онро ба ин рӯйхат илова намоед.</p><Link className="button button--green" href="/catalog">Ҷустуҷӯи маҳсулот →</Link></div>
      )}
    </InnerPage>
  );
}
