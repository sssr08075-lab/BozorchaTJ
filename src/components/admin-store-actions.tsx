"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type PendingStore = {
  id: string;
  name: string;
  phone: string;
  address: string | null;
};

export function AdminStoreActions({ store }: { store: PendingStore }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState("");

  async function updateStatus(action: "approve" | "reject") {
    setLoading(action);
    setError("");

    try {
      const supabase = createClient();
      const result = action === "approve"
        ? await supabase.rpc("owner_publish_store", {
            p_store_id: store.id,
            p_slug: `bozorcha-${store.id.slice(0, 8)}`,
          })
        : await supabase.rpc("owner_set_store_status", {
            p_store_id: store.id,
            p_status: "rejected",
          });

      if (result.error) {
        setError("Амалиёт иҷро нашуд. Танҳо соҳиби асосии BOZORCHA TJ иҷозати тасдиқ дорад.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Пайвастшавӣ ноком шуд.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="admin-store-actions">
      <button className="admin-approve" disabled={loading !== null} onClick={() => updateStatus("approve")} type="button">
        {loading === "approve" ? "Тасдиқ..." : "Тасдиқ кардан"}
      </button>
      <button className="admin-reject" disabled={loading !== null} onClick={() => updateStatus("reject")} type="button">
        {loading === "reject" ? "Рад..." : "Рад кардан"}
      </button>
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
    </div>
  );
}
