"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCartLines, saveCartLines } from "@/lib/marketplace/cart";
import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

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

export async function createOrderFromCart(formData: FormData) {
  if (!hasSupabasePublicEnv()) redirect("/cart?orderError=1");

  const shippingAddress = String(formData.get("shippingAddress") ?? "").trim();
  const buyerPhone = String(formData.get("buyerPhone") ?? "").trim();
  if (shippingAddress.length < 5 || shippingAddress.length > 500 || buyerPhone.length < 7 || buyerPhone.length > 30) {
    redirect("/cart?detailsError=1");
  }

  const lines = await getCartLines();
  if (!lines.length) redirect("/cart");

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  if (authError || typeof authData?.claims?.sub !== "string") redirect("/auth");

  const { error } = await supabase.rpc("create_bozorcha_orders", {
    p_items: lines.map((line) => ({ product_id: line.productId, quantity: line.quantity })),
    p_shipping_address: shippingAddress,
    p_buyer_phone: buyerPhone,
  });

  if (error) redirect("/cart?orderError=1");

  await saveCartLines([]);
  revalidatePath("/cart");
  revalidatePath("/orders");
  redirect("/orders?placed=1");
}
