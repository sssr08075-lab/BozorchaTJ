import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export async function getMyStore() {
  if (!hasSupabasePublicEnv()) return null;

  try {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getClaims();
    const userId = authData?.claims?.sub;
    if (authError || typeof userId !== "string") return null;

    const { data, error } = await supabase
      .from("stores")
      .select("id,name,status,logo_url,public_slug")
      .eq("owner_id", userId)
      .maybeSingle();

    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function getMyStoreProducts(storeId: string) {
  if (!hasSupabasePublicEnv()) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("id,name,price,photo_url,category,created_at")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false });

    if (error) return [];
    return data ?? [];
  } catch {
    return [];
  }
}

export type SellerMediaUsage = {
  images_used: number;
  images_limit: number;
  videos_used: number;
  videos_limit: number;
  stories_today: number;
  stories_daily_limit: number;
  timezone: string;
};

export type SellerStory = {
  id: string;
  storage_path: string;
  uploaded_at: string;
  expires_at: string;
};

export async function getMyMediaUsage(): Promise<SellerMediaUsage | null> {
  if (!hasSupabasePublicEnv()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("get_seller_media_usage");
    if (error || !data || typeof data !== "object" || Array.isArray(data)) return null;
    const value = data as Record<string, unknown>;
    return {
      images_used: Number(value.images_used ?? 0),
      images_limit: Number(value.images_limit ?? 280),
      videos_used: Number(value.videos_used ?? 0),
      videos_limit: Number(value.videos_limit ?? 20),
      stories_today: Number(value.stories_today ?? 0),
      stories_daily_limit: Number(value.stories_daily_limit ?? 5),
      timezone: typeof value.timezone === "string" ? value.timezone : "Asia/Dushanbe",
    };
  } catch {
    return null;
  }
}

export async function getMyStories(): Promise<SellerStory[]> {
  if (!hasSupabasePublicEnv()) return [];
  try {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getClaims();
    const userId = authData?.claims?.sub;
    if (authError || typeof userId !== "string") return [];

    const { data, error } = await supabase
      .from("seller_story_uploads")
      .select("id,storage_path,uploaded_at,expires_at")
      .eq("owner_id", userId)
      .is("deleted_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("uploaded_at", { ascending: false });

    if (error) return [];
    return data ?? [];
  } catch {
    return [];
  }
}
