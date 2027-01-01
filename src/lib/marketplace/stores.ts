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
