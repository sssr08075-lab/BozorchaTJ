"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function StoreRegistrationForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [instagram, setInstagram] = useState("");
  const [telegram, setTelegram] = useState("");
  const [facebook, setFacebook] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [logo, setLogo] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    let uploadedPath: string | null = null;

    try {
      const supabase = createClient();
      const { data: authData, error: authError } = await supabase.auth.getUser();
      const user = authData.user;

      if (authError || !user) {
        setError("Аввал ба аккаунти худ ворид шавед.");
        return;
      }

      let logoUrl: string | null = null;
      if (logo) {
        const extension = logo.type === "image/png" ? "png" : logo.type === "image/webp" ? "webp" : "jpg";
        uploadedPath = `${user.id}/store-logos/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from("product-photos")
          .upload(uploadedPath, logo, {
            cacheControl: "3600",
            contentType: logo.type,
            upsert: false,
          });

        if (uploadError) {
          setError("Акси мағоза бор нашуд. Андоза ва формати файлро санҷед.");
          return;
        }
        logoUrl = supabase.storage.from("product-photos").getPublicUrl(uploadedPath).data.publicUrl;
      }

      const { error: insertError } = await supabase.from("stores").insert({
        name: name.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || null,
        address: address.trim() || null,
        instagram: instagram.trim() || null,
        telegram: telegram.trim() || null,
        facebook: facebook.trim() || null,
        tiktok: tiktok.trim() || null,
        logo_url: logoUrl,
        owner_id: user.id,
        status: "pending",
      });

      if (insertError) {
        if (uploadedPath) await supabase.storage.from("product-photos").remove([uploadedPath]);
        setError("Мағоза сабт нашуд. Эҳтимол, шумо аллакай мағоза доред ё маълумот нодуруст аст.");
        return;
      }

      router.push("/profile?store=pending");
      router.refresh();
    } catch {
      if (uploadedPath) {
        try {
          const supabase = createClient();
          await supabase.storage.from("product-photos").remove([uploadedPath]);
        } catch {
          // Preserve the original upload/registration error.
        }
      }
      setError("Пайвастшавӣ ба Supabase ноком шуд. Танзимоти муҳитро санҷед.");
    } finally {
      setLoading(false);
    }
  }

  function chooseLogo(file: File | undefined) {
    setError("");
    if (!file) {
      setLogo(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Танҳо JPG, PNG ё WEBP иҷозат аст.");
      setLogo(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Акс бояд аз 5 МБ хурд бошад.");
      setLogo(null);
      return;
    }
    setLogo(file);
  }

  return (
    <form className="store-form" onSubmit={submit}>
      <div className="store-form__grid">
        <label>Номи мағоза<input onChange={(event) => setName(event.target.value)} required maxLength={80} value={name} placeholder="Масалан: Мағозаи Сомон" /></label>
        <label>Рақами телефон<input onChange={(event) => setPhone(event.target.value)} required maxLength={24} value={phone} placeholder="+992..." type="tel" /></label>
        <label>WhatsApp<input onChange={(event) => setWhatsapp(event.target.value)} maxLength={24} value={whatsapp} placeholder="+992..." type="tel" /></label>
        <label>Суроғаи мағоза<input onChange={(event) => setAddress(event.target.value)} maxLength={180} value={address} placeholder="Шаҳр, кӯча, бозор..." /></label>
        <label>Instagram<input onChange={(event) => setInstagram(event.target.value)} maxLength={120} value={instagram} placeholder="@username ё пайванд" /></label>
        <label>Telegram<input onChange={(event) => setTelegram(event.target.value)} maxLength={120} value={telegram} placeholder="@username ё пайванд" /></label>
        <label>Facebook<input onChange={(event) => setFacebook(event.target.value)} maxLength={180} value={facebook} placeholder="Пайванди саҳифа" /></label>
        <label>TikTok<input onChange={(event) => setTiktok(event.target.value)} maxLength={180} value={tiktok} placeholder="@username ё пайванд" /></label>
      </div>
      <label className="store-form__upload">Акси мағоза (то 5 МБ)
        <input accept="image/jpeg,image/png,image/webp" onChange={(event) => chooseLogo(event.target.files?.[0])} type="file" />
        <small>{logo ? logo.name : "JPG, PNG ё WEBP"}</small>
      </label>
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
      <button className="button button--green" disabled={loading} type="submit">{loading ? "Сабт шуда истодааст..." : "Фиристодан барои тасдиқ →"}</button>
      <p className="sample-note">Мағоза бо ҳолати «интизорӣ» сабт мешавад. Пас аз тасдиқи администратор саҳифаи он оммавӣ мегардад.</p>
    </form>
  );
}
