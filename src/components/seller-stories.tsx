"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { SellerStory } from "@/lib/marketplace/seller";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_VIDEO_BYTES = 30 * 1024 * 1024;

async function compressStoryImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Браузер коркарди аксро дастгирӣ намекунад.");
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let quality = 0.86;
  let blob: Blob | null = null;
  while (quality >= 0.46) {
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
    if (blob && blob.size <= MAX_IMAGE_BYTES) break;
    quality -= 0.1;
  }
  if (!blob || blob.size > MAX_IMAGE_BYTES) {
    throw new Error("Аксро то 3 МБ фишурда кардан нашуд. Акси дигар интихоб кунед.");
  }
  return new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "story"}.webp`, {
    type: "image/webp",
    lastModified: Date.now(),
  });
}

function tajikistanDay() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dushanbe",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function SellerStories({
  initialStories,
  storiesUsed,
  storiesLimit,
}: {
  initialStories: SellerStory[];
  storiesUsed: number;
  storiesLimit: number;
}) {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const remaining = Math.max(0, storiesLimit - storiesUsed);
  const stories = useMemo(() => initialStories, [initialStories]);

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setError("");
    setNotice("");
    setPreviewUrl("");
    setSelectedFile(null);
    if (!file) return;
    if (file.type.startsWith("image/") && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Барои Stories танҳо JPG, PNG, WEBP, MP4 ё WEBM иҷозат аст.");
      return;
    }
    if (file.type.startsWith("image/") && file.size > 15 * 1024 * 1024) {
      setError("Акс пеш аз фишурдасозӣ набояд аз 15 МБ зиёд бошад.");
      return;
    }
    if (file.type.startsWith("video/") && !["video/mp4", "video/webm"].includes(file.type)) {
      setError("Видео бояд MP4 ё WEBM бошад.");
      return;
    }
    if (file.type.startsWith("video/") && file.size > MAX_VIDEO_BYTES) {
      setError("Ҳаҷми видео набояд аз 30 МБ зиёд бошад.");
      return;
    }
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      setError("Файли интихобшуда акс ё видео нест.");
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function uploadStory() {
    if (!selectedFile || busy || remaining <= 0) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) throw new Error("Барои бор кардани Story ба аккаунти фурӯшанда ворид шавед.");

      const isImage = selectedFile.type.startsWith("image/");
      const file = isImage ? await compressStoryImage(selectedFile) : selectedFile;
      if (isImage && file.size > MAX_IMAGE_BYTES) throw new Error("Акс бояд то 3 МБ бошад.");
      if (!isImage && file.size > MAX_VIDEO_BYTES) throw new Error("Видео бояд то 30 МБ бошад.");

      const extension = isImage ? "webp" : file.type === "video/webm" ? "webm" : "mp4";
      const path = `${authData.user.id}/stories/${tajikistanDay()}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("product-photos").upload(path, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) {
        if (/daily story limit/i.test(uploadError.message)) throw new Error("Меъёри 5 Story барои имрӯз пур шудааст.");
        if (/approved store/i.test(uploadError.message)) throw new Error("Танҳо мағозаи тасдиқшуда метавонад Story гузорад.");
        throw new Error(uploadError.message || "Боркунии Story ноком шуд.");
      }
      setSelectedFile(null);
      setPreviewUrl("");
      setNotice("Story бор карда шуд. Он баъди 24 соат аз намоиш мебарояд.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Хатои номаълум ҳангоми боркунӣ.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteStory(story: SellerStory) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase.storage.from("product-photos").remove([story.storage_path]);
      if (deleteError) throw new Error(deleteError.message || "Нест кардани Story ноком шуд.");
      setNotice("Story нест карда шуд. Ҷойи квотаи рӯзона барқарор намешавад.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Нест кардани Story ноком шуд.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="seller-stories-panel">
      <div className="seller-stories-panel__heading">
        <div><span className="store-status">Stories · 24 соат</span><h2>Ҳикояҳои мағоза</h2><p>То 5 акс ё видео дар як рӯз. Ҳисоб аз соати 00:00 бо вақти Тоҷикистон нав мешавад.</p></div>
        <strong>{storiesUsed}/{storiesLimit}</strong>
      </div>
      <div className="seller-stories-meter" role="progressbar" aria-valuemin={0} aria-valuemax={storiesLimit} aria-valuenow={Math.min(storiesUsed, storiesLimit)}>
        <span style={{ width: `${Math.min(100, (storiesUsed / Math.max(1, storiesLimit)) * 100)}%` }} />
      </div>
      <div className="seller-stories-upload">
        <label>Акс ё видео интихоб кунед<input accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" disabled={busy || remaining <= 0} onChange={chooseFile} type="file" /></label>
        <small>Акс: то 2048 px ва 3 МБ баъди фишурдасозӣ · Видео: MP4/WEBM то 30 МБ.</small>
        {previewUrl ? (
          <div className="seller-story-preview">
            {selectedFile?.type.startsWith("video/") ? <video controls muted playsInline src={previewUrl} /> : <img alt="Пешнамоиши Story" src={previewUrl} />}
          </div>
        ) : null}
        <button className="button button--green" disabled={!selectedFile || busy || remaining <= 0} onClick={uploadStory} type="button">
          {busy ? "Лутфан интизор шавед..." : remaining <= 0 ? "Меъёри имрӯз пур шуд" : "Бор кардани Story →"}
        </button>
      </div>
      {error ? <p className="staff-feedback staff-feedback--error" role="alert">{error}</p> : null}
      {notice ? <p className="staff-feedback staff-feedback--success" role="status">{notice}</p> : null}
      <div className="seller-stories-list">
        <h3>Stories-и фаъол</h3>
        {stories.length ? stories.map((story) => {
          const mediaUrl = createClient().storage.from("product-photos").getPublicUrl(story.storage_path).data.publicUrl;
          const isVideo = /\.(mp4|webm)$/i.test(story.storage_path);
          return (
            <article className="seller-story-card" key={story.id}>
              <div className="seller-story-card__media">
                {isVideo ? <video controls playsInline preload="metadata" src={mediaUrl} /> : <img alt="Story-и мағоза" loading="lazy" src={mediaUrl} />}
              </div>
              <div className="seller-story-card__details"><strong>{new Date(story.expires_at).toLocaleString("tg-TJ", { dateStyle: "short", timeStyle: "short" })}</strong><small>Муҳлати анҷом</small><button className="seller-story-delete" disabled={busy} onClick={() => deleteStory(story)} type="button">Нест кардан</button></div>
            </article>
          );
        }) : <p className="sample-note">Ҳоло Story-и фаъол нест.</p>}
      </div>
    </section>
  );
}
