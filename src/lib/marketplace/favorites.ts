import "server-only";
import { cookies } from "next/headers";

const FAVORITES_COOKIE = "bozorcha_favorites";
const MAX_FAVORITES = 200;

export async function getFavoriteIds() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(FAVORITES_COOKIE)?.value;
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === "string" && id.length > 0 && id.length <= 100))].slice(0, MAX_FAVORITES);
  } catch {
    return [];
  }
}

export async function saveFavoriteIds(ids: string[]) {
  const cookieStore = await cookies();
  const safeIds = [...new Set(ids.filter((id) => typeof id === "string" && id.length > 0 && id.length <= 100))].slice(0, MAX_FAVORITES);
  cookieStore.set(FAVORITES_COOKIE, JSON.stringify(safeIds), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}
