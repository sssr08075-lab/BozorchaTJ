import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export async function getApprovedStores() {
  if (!hasSupabasePublicEnv()) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("stores")
      .select("id,name,logo_url,public_slug,address,phone,whatsapp,instagram,telegram,facebook,tiktok")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) return [];
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getApprovedStore(identifier: string) {
  if (!hasSupabasePublicEnv()) return null;

  try {
    const supabase = await createClient();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(identifier);
    let query = supabase
      .from("stores")
      .select("id,name,logo_url,public_slug,address,phone,whatsapp,instagram,telegram,facebook,tiktok")
      .eq("status", "approved");

    query = isUuid ? query.eq("id", identifier) : query.eq("public_slug", identifier);
    const { data, error } = await query.maybeSingle();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}


export type PublicStory = {
  story_id: string;
  store_id: string;
  store_name: string;
  public_slug: string | null;
  logo_url: string | null;
  storage_path: string;
  mime_type: string;
  uploaded_at: string;
  expires_at: string;
  media_url: string;
};

export async function getPublicStories(storeId?: string): Promise<PublicStory[]> {
  if (!hasSupabasePublicEnv()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("list_public_bozorcha_stories", {
      p_store_id: storeId ?? null,
    });
    if (error || !data) return [];
    return data.map((story) => ({
      ...story,
      media_url: supabase.storage.from("product-photos").getPublicUrl(story.storage_path).data.publicUrl,
    }));
  } catch {
    return [];
  }
}
