"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type OrganizationType = "shop" | "warehouse" | "store" | "stall" | "factory" | "workshop" | "other";

export function StoreRegistrationForm() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [organizationType, setOrganizationType] = useState<OrganizationType>("shop");
  const [address, setAddress] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [telegram, setTelegram] = useState("");
  const [buildingPhoto, setBuildingPhoto] = useState<File | null>(null);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function useCurrentLocation() {
    setLocationMessage("");
    if (!navigator.geolocation) {
      setLocationMessage("Ҷойгиршавӣ дар ин дастгоҳ дастгирӣ намешавад. Суроғаро дастӣ нависед.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setLocationMessage("Ҷойгиршавӣ муайян шуд.");
      },
      () => setLocationMessage("Иҷозати ҷойгиршавӣ дода нашуд. Суроғаро дастӣ ворид кунед."),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    let uploadedPhotoPath: string | null = null;
    try {
      const supabase = createClient();
      const { data: authData, error: authError } = await supabase.auth.getUser();
      const user = authData.user;
      if (authError || !user) {
        setError("Аввал бо Google ба аккаунти худ ворид шавед.");
        return;
      }

      if (buildingPhoto) {
        const extension = buildingPhoto.type === "image/png" ? "png" : buildingPhoto.type === "image/webp" ? "webp" : "jpg";
        uploadedPhotoPath = `${user.id}/applications/${crypto.randomUUID()}.${extension}`;
        const { error: photoError } = await supabase.storage.from("seller-application-private").upload(uploadedPhotoPath, buildingPhoto, {
          cacheControl: "3600", contentType: buildingPhoto.type, upsert: false,
        });
        if (photoError) {
          setError("Акси бино бор нашуд. Андоза ва формати файлро санҷед.");
          return;
        }
      }

      const { error: insertError } = await supabase.from("seller_applications").insert({
        user_id: user.id,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        organization_name: organizationName.trim(),
        organization_type: organizationType,
        latitude,
        longitude,
        address_text: address.trim(),
        building_photo_path: uploadedPhotoPath,
        whatsapp_phone: whatsapp.trim() || null,
        telegram_contact: telegram.trim() || null,
        status: "pending",
      });

      if (insertError) {
        if (uploadedPhotoPath) await supabase.storage.from("seller-application-private").remove([uploadedPhotoPath]);
        setError(insertError.message.includes("duplicate")
          ? "Дархости шумо аллакай сабт шудааст."
          : "Дархост сабт нашуд. Маълумотро санҷида, дубора кӯшиш кунед.");
        return;
      }
      router.push("/profile?application=pending");
      router.refresh();
    } catch {
      if (uploadedPhotoPath) {
        try { const supabase = createClient(); await supabase.storage.from("seller-application-private").remove([uploadedPhotoPath]); } catch { /* Keep the original submission error. */ }
      }
      setError("Пайвастшавӣ ноком шуд. Танзимоти Supabase ва интернетро санҷед.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="store-form" onSubmit={submit}>
      <div className="store-form__grid">
        <label>Ном<input required maxLength={80} value={firstName} onChange={(event) => setFirstName(event.target.value)} autoComplete="given-name" /></label>
        <label>Насаб<input required maxLength={80} value={lastName} onChange={(event) => setLastName(event.target.value)} autoComplete="family-name" /></label>
        <label>Номи ташкилот / нуқтаи савдо<input required minLength={2} maxLength={120} value={organizationName} onChange={(event) => setOrganizationName(event.target.value)} placeholder="Масалан: Мағозаи Сомон" /></label>
        <label>Навъи фаъолият
          <select value={organizationType} onChange={(event) => setOrganizationType(event.target.value as OrganizationType)}>
            <option value="shop">Мағоза</option>
            <option value="warehouse">Анбор</option>
            <option value="store">Маркази савдо</option>
            <option value="stall">Дӯкон / раста</option>
            <option value="factory">Корхона</option>
            <option value="workshop">Коргоҳ</option>
            <option value="other">Дигар</option>
          </select>
        </label>
        <label>Суроғаи пурра<input required minLength={3} maxLength={500} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Вилоят, шаҳр, кӯча, бозор..." /></label>
        <label>WhatsApp<input type="tel" maxLength={30} value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} placeholder="+992..." /></label>
        <label>Telegram<input maxLength={120} value={telegram} onChange={(event) => setTelegram(event.target.value)} placeholder="@username ё рақам" /></label>
      </div>
      <label className="store-form__upload">Акси бино (ихтиёрӣ, то 5 МБ)
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
          const file = event.target.files?.[0] ?? null;
          if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setBuildingPhoto(null); setError("Танҳо JPG, PNG ё WEBP иҷозат аст."); return; }
          if (file && file.size > 5 * 1024 * 1024) { setBuildingPhoto(null); setError("Акси бино бояд аз 5 МБ хурд бошад."); return; }
          setError(""); setBuildingPhoto(file);
        }} />
        <small>{buildingPhoto ? buildingPhoto.name : "Акс махфӣ нигоҳ дошта мешавад ва танҳо шумо ва Owner мебинед."}</small>
      </label>
      <div className="store-form__upload">
        <button className="button button--secondary" type="button" onClick={useCurrentLocation}>Муайян кардани ҷойгиршавӣ</button>
        {locationMessage ? <small role="status">{locationMessage}</small> : null}
        {latitude !== null && longitude !== null ? <small>Координатаҳо сабт шуданд.</small> : null}
      </div>
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
      <button className="button button--green" disabled={loading} type="submit">{loading ? "Фиристода мешавад..." : "Фиристодани дархост ба Owner →"}</button>
      <p className="sample-note">Маълумот махфӣ мемонад ва танҳо Owner онро мебинад. Баррасӣ то 72 соат давом мекунад. То тасдиқ шудан, нашри маҳсулот дастрас нест.</p>
    </form>
  );
}
