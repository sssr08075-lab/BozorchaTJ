"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function ProductDeleteButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function removeProduct() {
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase.from("products").delete().eq("id", productId);
      if (deleteError) {
        setError("Маҳсулот нест карда нашуд.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Пайвастшавӣ ноком шуд.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="product-manage-action">
      <button className="admin-reject" disabled={loading} onClick={removeProduct} type="button">
        {loading ? "Нест..." : "Нест кардан"}
      </button>
      {error ? <small role="alert">{error}</small> : null}
    </div>
  );
}
