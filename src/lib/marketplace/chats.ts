import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";

export async function getMyChats() {
  if (!hasSupabasePublicEnv()) return null;

  try {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getClaims();
    const userId = authData?.claims?.sub;
    if (authError || typeof userId !== "string") return null;

    const { data: chats, error } = await supabase
      .from("buyer_store_chats")
      .select("id,buyer_id,seller_id,store_id,product_id,updated_at")
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
      .order("updated_at", { ascending: false })
      .limit(50);

    if (error || !chats?.length) return { userId, chats: [] };

    const storeIds = [...new Set(chats.map((chat) => chat.store_id))];
    const productIds = [...new Set(chats.map((chat) => chat.product_id))];
    const chatIds = chats.map((chat) => chat.id);

    const [storesResult, productsResult, messagesResult] = await Promise.all([
      supabase.from("stores").select("id,name").in("id", storeIds),
      supabase.from("products").select("id,name").in("id", productIds),
      supabase.from("buyer_store_messages").select("chat_id,message,sender_id,created_at").in("chat_id", chatIds).order("created_at", { ascending: false }),
    ]);

    const storeNames = new Map((storesResult.data ?? []).map((store) => [store.id, store.name]));
    const productNames = new Map((productsResult.data ?? []).map((product) => [product.id, product.name]));
    const latestMessages = new Map<string, { message: string; created_at: string }>();

    for (const message of messagesResult.data ?? []) {
      if (!latestMessages.has(message.chat_id)) {
        latestMessages.set(message.chat_id, { message: message.message, created_at: message.created_at });
      }
    }

    return {
      userId,
      chats: chats.map((chat) => ({
        ...chat,
        storeName: storeNames.get(chat.store_id) ?? "Мағоза",
        productName: productNames.get(chat.product_id) ?? "Маҳсулот",
        lastMessage: latestMessages.get(chat.id)?.message ?? "Суҳбат оғоз шуд",
        lastMessageAt: latestMessages.get(chat.id)?.created_at ?? chat.updated_at,
      })),
    };
  } catch {
    return null;
  }
}

export async function getChatById(id: string) {
  if (!hasSupabasePublicEnv()) return null;

  try {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getClaims();
    const userId = authData?.claims?.sub;
    if (authError || typeof userId !== "string") return null;

    const { data: chat, error } = await supabase
      .from("buyer_store_chats")
      .select("id,buyer_id,seller_id,store_id,product_id,updated_at")
      .eq("id", id)
      .maybeSingle();

    if (error || !chat) return null;

    const [storeResult, productResult, messagesResult] = await Promise.all([
      supabase.from("stores").select("name").eq("id", chat.store_id).maybeSingle(),
      supabase.from("products").select("name").eq("id", chat.product_id).maybeSingle(),
      supabase.from("buyer_store_messages").select("id,message,sender_id,created_at").eq("chat_id", id).order("created_at", { ascending: true }).limit(100),
    ]);

    return {
      ...chat,
      userId,
      isSeller: chat.seller_id === userId,
      storeName: storeResult.data?.name ?? "Мағоза",
      productName: productResult.data?.name ?? "Маҳсулот",
      messages: messagesResult.data ?? [],
    };
  } catch {
    return null;
  }
}
