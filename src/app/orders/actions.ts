"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateOrderStatus(formData: FormData) {
  const orderId = String(formData.get("orderId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();

  if (!orderId || !["accepted", "prepared", "shipped", "completed", "cancelled"].includes(status)) {
    redirect("/orders?statusError=1");
  }

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  if (authError || typeof authData?.claims?.sub !== "string") redirect("/auth");

  const { error } = await supabase.rpc("set_bozorcha_order_status", {
    p_order_id: orderId,
    p_status: status,
  });

  if (error) redirect("/orders?statusError=1");

  revalidatePath("/orders");
  redirect("/orders?updated=1");
}
