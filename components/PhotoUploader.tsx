"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { uploadToPhotos } from "@/lib/supabase/upload";

type Props = {
  /** Form submit edildiğinde sunucuya gidecek hidden input'un adı */
  name: string;
  /** Bucket içinde klasör (ör. "caravans", "blogs") */
  folder: string;
  label: string;
  required?: boolean;
  defaultValue?: string;
  aspect?: "video" | "square" | "wide";
};

const ASPECT_CLASS: Record<NonNullable<Props["aspect"]>, string> = {
  video: "aspect-[16/10]",
  square: "aspect-square",
  wide: "aspect-[21/9]"
};

/**
 * Tekli görsel yükleyici.
 *
 * Kullanıcı dosya seçer → Supabase Storage'daki `photos` bucket'ına yüklenir
 * → dönen public URL, gizli bir input üzerinden formla birlikte sunucu
 * aksiyonuna gönderilir. Eski "URL yapıştır" kutularını değiştirir.
 */
export default function PhotoUploader({
  name,
  folder,
  label,
  required,
  defaultValue,
  aspect = "video"
}: Props) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string>(defaultValue ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const publicUrl = await uploadToPhotos(file, folder);
      setUrl(publicUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Yükleme başarısız.";
      setError(msg);
    } finally {
      setLoading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function clear() {
    setUrl("");
    setError(null);
  }

  return (
    <div className="block">
      <span className="block text-sm font-medium text-brand-900">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </span>

      <input type="hidden" name={name} value={url} required={required} />

      {url ? (
        <div
          className={`relative mt-1.5 overflow-hidden rounded-xl border border-brand-200 bg-brand-50 ${ASPECT_CLASS[aspect]}`}
        >
          <Image
            src={url}
            alt="Yüklenen görsel"
            fill
            sizes="480px"
            className="object-cover"
            unoptimized
          />
          <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
            <span className="truncate rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur">
              Yüklendi
            </span>
            <div className="flex items-center gap-1.5">
              <label
                htmlFor={inputId}
                className="cursor-pointer rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-900 shadow transition hover:bg-white"
              >
                Değiştir
              </label>
              <button
                type="button"
                onClick={clear}
                className="rounded-full bg-red-600/95 px-3 py-1 text-xs font-semibold text-white shadow transition hover:bg-red-700"
              >
                Kaldır
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`mt-1.5 flex ${ASPECT_CLASS[aspect]} cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50/40 p-6 text-center text-sm text-brand-700 transition hover:border-brand-400 hover:bg-brand-50 ${
            loading ? "cursor-wait opacity-70" : ""
          }`}
        >
          {loading ? (
            <>
              <Spinner />
              <span className="font-semibold">Yükleniyor…</span>
            </>
          ) : (
            <>
              <span className="text-3xl" aria-hidden="true">
                📁
              </span>
              <span className="font-semibold">Dosya seç</span>
              <span className="text-xs text-brand-500">
                PNG, JPG veya WEBP · en fazla 8MB
              </span>
            </>
          )}
        </label>
      )}

      <input
        id={inputId}
        ref={fileRef}
        type="file"
        accept="image/*"
        disabled={loading}
        onChange={handleChange}
        className="sr-only"
      />

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <span
      className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-brand-300 border-t-brand-700"
      aria-hidden="true"
    />
  );
}
