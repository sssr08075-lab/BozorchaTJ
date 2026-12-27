"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getFavoriteIds, saveFavoriteIds } from "@/lib/marketplace/favorites";

export async function addToFavorites(formData: FormData) {
  const productId = String(formData.get("productId") ?? "").trim();
  if (!productId || productId.length > 100) redirect("/catalog");

  const ids = await getFavoriteIds();
  await saveFavoriteIds([...ids, productId]);
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath("/profile/favorites");
  redirect("/profile/favorites");
}

export async function removeFromFavorites(formData: FormData) {
  const productId = String(formData.get("productId") ?? "").trim();
  const ids = await getFavoriteIds();
  await saveFavoriteIds(ids.filter((id) => id !== productId));
  revalidatePath("/profile/favorites");
  redirect("/profile/favorites");
}
