"use client";

import { createClient } from "./client";

const BUCKET = "photos";
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

const EXT_FROM_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif"
};

function pickExt(file: File): string {
  const dotExt = file.name.split(".").pop()?.toLowerCase();
  if (dotExt && /^[a-z0-9]{2,5}$/.test(dotExt)) return dotExt;
  return EXT_FROM_MIME[file.type] ?? "bin";
}

function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * Seçilen dosyayı Supabase Storage'daki `photos` bucket'ına yükler ve
 * kamuya açık URL'sini döndürür.
 *
 * @param file   <input type="file"> üzerinden seçilen File nesnesi
 * @param folder bucket içinde klasör (ör. "caravans", "blogs")
 */
export async function uploadToPhotos(
  file: File,
  folder: string
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Yalnızca görsel dosyaları yüklenebilir.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error(
      `Dosya boyutu çok büyük. En fazla ${Math.round(MAX_BYTES / 1024 / 1024)}MB olabilir.`
    );
  }

  const supabase = createClient();
  const ext = pickExt(file);
  const path = `${folder.replace(/[^a-z0-9_\-/]/gi, "")}/${randomId()}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || undefined
    });

  if (uploadErr) {
    throw new Error(
      uploadErr.message.includes("row-level security")
        ? "Yükleme yetkisi yok: Supabase Storage 'photos' bucket'ına 'authenticated' rolü için INSERT policy tanımla."
        : uploadErr.message
    );
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  if (!data.publicUrl) {
    throw new Error("Public URL alınamadı.");
  }
  return data.publicUrl;
}
