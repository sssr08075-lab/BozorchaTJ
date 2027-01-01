"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCartLines, saveCartLines } from "@/lib/marketplace/cart";

export async function addToCart(formData: FormData) {
  const productId = String(formData.get("productId") ?? "").trim();
  if (!productId || productId.length > 100) redirect("/catalog");

  const lines = await getCartLines();
  const existing = lines.find((line) => line.productId === productId);

  if (existing) {
    existing.quantity = Math.min(existing.quantity + 1, 99);
  } else if (lines.length < 50) {
    lines.push({ productId, quantity: 1 });
  }

  await saveCartLines(lines);
  revalidatePath("/cart");
  redirect("/cart?added=1");
}

export async function updateCartQuantity(formData: FormData) {
  const productId = String(formData.get("productId") ?? "").trim();
  const delta = Number(formData.get("delta"));
  if (!productId || ![-1, 1].includes(delta)) redirect("/cart");

  const lines = await getCartLines();
  const item = lines.find((line) => line.productId === productId);

  if (item) {
    item.quantity += delta;
    const nextLines = lines.filter((line) => line.quantity > 0);
    await saveCartLines(nextLines);
  }

  revalidatePath("/cart");
  redirect("/cart");
}

export async function removeFromCart(formData: FormData) {
  const productId = String(formData.get("productId") ?? "").trim();
  const lines = await getCartLines();
  await saveCartLines(lines.filter((line) => line.productId !== productId));
  revalidatePath("/cart");
  redirect("/cart");
}
