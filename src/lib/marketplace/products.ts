import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import type { ProductCardData } from "@/components/product-card";

function formatSomoni(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 })
    .format(value)
    .replaceAll(",", " ");
}

export type ProductFilters = {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc";
};

export async function getLatestProducts(filters: ProductFilters = {}): Promise<ProductCardData[]> {
  if (!hasSupabasePublicEnv()) return [];

  try {
    const supabase = await createClient();
    let query = supabase
      .from("products")
      .select("id,name,price,photo_url,category,store_id");

    if (filters.q) query = query.ilike("name", `%${filters.q}%`);
    if (filters.category) query = query.eq("category", filters.category);
    if (typeof filters.minPrice === "number") query = query.gte("price", filters.minPrice);
    if (typeof filters.maxPrice === "number") query = query.lte("price", filters.maxPrice);

    if (filters.sort === "price-asc") query = query.order("price", { ascending: true });
    else if (filters.sort === "price-desc") query = query.order("price", { ascending: false });
    else query = query.order("created_at", { ascending: false });

    const { data: rows, error } = await query.limit(24);
    if (error || !rows?.length) return [];

    const storeIds = [...new Set(rows.map((row) => row.store_id))];
    const { data: stores } = await supabase
      .from("stores")
      .select("id,name")
      .in("id", storeIds);

    const storeNames = new Map((stores ?? []).map((store) => [store.id, store.name]));

    return rows.map((row, index) => ({
      id: row.id,
      title: row.name,
      price: formatSomoni(Number(row.price)),
      badge: "НАВ",
      art: "🛍️",
      tone: (["violet", "blue", "slate"] as const)[index % 3],
      imageUrl: row.photo_url,
      storeName: storeNames.get(row.store_id) ?? "Мағоза",
    }));
  } catch {
    return [];
  }
}

export async function getProductById(id: string) {
  if (!hasSupabasePublicEnv()) return null;

  try {
    const supabase = await createClient();
    const { data: product, error } = await supabase
      .from("products")
      .select("id,name,price,photo_url,category,description,store_id")
      .eq("id", id)
      .maybeSingle();

    if (error || !product) return null;

    const { data: store } = await supabase
      .from("stores")
      .select("name,public_slug")
      .eq("id", product.store_id)
      .maybeSingle();

    return {
      ...product,
      storeName: store?.name ?? "Мағоза",
      storeSlug: store?.public_slug ?? null,
      formattedPrice: formatSomoni(Number(product.price)),
    };
  } catch {
    return null;
  }
}

export async function getProductsByIds(ids: string[]) {
  if (!hasSupabasePublicEnv() || ids.length === 0) return [];

  const validIds = ids.filter((id) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id),
  );
  if (validIds.length === 0) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("id,name,price,photo_url,category")
      .in("id", validIds);

    if (error) return [];
    return data ?? [];
  } catch {
    return [];
  }
}
