import "server-only";
import { cookies } from "next/headers";

const CART_COOKIE = "bozorcha_cart";
const MAX_CART_ITEMS = 50;

export type CartLine = { productId: string; quantity: number };

function parseCart(raw?: string): CartLine[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const unique = new Map<string, CartLine>();
    for (const item of value) {
      if (
        item &&
        typeof item.productId === "string" &&
        item.productId.length > 0 &&
        item.productId.length <= 100 &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1 &&
        item.quantity <= 99
      ) {
        unique.set(item.productId, { productId: item.productId, quantity: item.quantity });
      }
    }
    return [...unique.values()].slice(0, MAX_CART_ITEMS);
  } catch {
    return [];
  }
}

export async function getCartLines() {
  const cookieStore = await cookies();
  return parseCart(cookieStore.get(CART_COOKIE)?.value);
}

export async function saveCartLines(lines: CartLine[]) {
  const cookieStore = await cookies();
  cookieStore.set(CART_COOKIE, JSON.stringify(parseCart(JSON.stringify(lines))), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}
