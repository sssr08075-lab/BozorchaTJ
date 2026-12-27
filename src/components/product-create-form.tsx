"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const categories = ["Электроника", "Либос", "Хона ва боғ", "Мебел", "Сохтмон", "Варзиш", "Зебоӣ ва саломатӣ", "Дигар"];

export function ProductCreateForm({ storeId }: { storeId: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    let uploadedPath: string | null = null;

    try {
      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        setError("Нарх бояд аз сифр зиёд бошад.");
        return;
      }

      const supabase = createClient();
      const { data: authData, error: authError } = await supabase.auth.getUser();
      const user = authData.user;
      if (authError || !user) {
        setError("Аввал ба аккаунти худ ворид шавед.");
        return;
      }

      let photoUrl: string | null = null;
      if (photo) {
        const extension = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
        uploadedPath = `${user.id}/products/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("product-photos").upload(uploadedPath, photo, {
          cacheControl: "3600",
          contentType: photo.type,
          upsert: false,
        });
        if (uploadError) {
          setError("Акси маҳсулот бор нашуд.");
          return;
        }
        photoUrl = supabase.storage.from("product-photos").getPublicUrl(uploadedPath).data.publicUrl;
      }

      const { error: insertError } = await supabase.from("products").insert({
        store_id: storeId,
        name: name.trim(),
        price: numericPrice,
        category,
        description: description.trim() || null,
        photo_url: photoUrl,
      });

      if (insertError) {
        if (uploadedPath) await supabase.storage.from("product-photos").remove([uploadedPath]);
        setError("Маҳсулот сабт нашуд. Танҳо мағозаи тасдиқшуда метавонад маҳсулот илова кунад.");
        return;
      }

      setName("");
      setPrice("");
      setDescription("");
      setPhoto(null);
      router.refresh();
    } catch {
      if (uploadedPath) {
        try {
          const supabase = createClient();
          await supabase.storage.from("product-photos").remove([uploadedPath]);
        } catch {
          // Keep the original error visible.
        }
      }
      setError("Пайвастшавӣ ба Supabase ноком шуд.");
    } finally {
      setLoading(false);
    }
  }

  function choosePhoto(file: File | undefined) {
    setError("");
    if (!file) {
      setPhoto(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Танҳо JPG, PNG ё WEBP иҷозат аст.");
      setPhoto(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Акс бояд аз 5 МБ хурд бошад.");
      setPhoto(null);
      return;
    }
    setPhoto(file);
  }

  return (
    <form className="store-form" onSubmit={submit}>
      <div className="store-form__grid">
        <label>Номи маҳсулот<input maxLength={120} onChange={(event) => setName(event.target.value)} placeholder="Номи маҳсулот" required value={name} /></label>
        <label>Нарх (сомонӣ)<input min="0.01" onChange={(event) => setPrice(event.target.value)} placeholder="0.00" required step="0.01" type="number" value={price} /></label>
        <label>Категория<select onChange={(event) => setCategory(event.target.value)} value={category}>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Акси маҳсулот<input accept="image/jpeg,image/png,image/webp" onChange={(event) => choosePhoto(event.target.files?.[0])} type="file" /><small>{photo ? photo.name : "JPG, PNG ё WEBP — то 5 МБ"}</small></label>
      </div>
      <label className="store-form__description">Тавсифи маҳсулот<textarea maxLength={2000} onChange={(event) => setDescription(event.target.value)} placeholder="Андоза, ранг, ҳолат ва хусусиятҳо..." rows={4} value={description} /></label>
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
      <button className="button button--green" disabled={loading} type="submit">{loading ? "Сабт..." : "Илова кардани маҳсулот →"}</button>
    </form>
  );
}
