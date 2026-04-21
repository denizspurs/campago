"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { uploadToPhotos } from "@/lib/supabase/upload";

type Props = {
  name: string;
  folder: string;
  label: string;
  defaultValue?: string[];
};

/**
 * Çoklu görsel yükleyici. Her yüklenen public URL sırasıyla listeye eklenir;
 * form submit'te gizli input'a satır satır (newline-separated) yazılır.
 * Server tarafındaki `parseList` bu formatı zaten anlıyor.
 */
export default function MultiPhotoUploader({
  name,
  folder,
  label,
  defaultValue = []
}: Props) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setError(null);
    setLoading(true);
    setProgress({ done: 0, total: files.length });

    const uploaded: string[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const u = await uploadToPhotos(files[i], folder);
        uploaded.push(u);
        setProgress({ done: i + 1, total: files.length });
      }
      setUrls((prev) => [...prev, ...uploaded]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Yükleme başarısız.";
      setError(msg);
      if (uploaded.length > 0) {
        setUrls((prev) => [...prev, ...uploaded]);
      }
    } finally {
      setLoading(false);
      setProgress(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removeAt(i: number) {
    setUrls((prev) => prev.filter((_, idx) => idx !== i));
  }

  return (
    <div className="block">
      <div className="flex items-center justify-between gap-2">
        <span className="block text-sm font-medium text-brand-900">{label}</span>
        {urls.length > 0 && (
          <span className="text-xs text-brand-600">{urls.length} fotoğraf</span>
        )}
      </div>

      {/* Server action için değerleri satır satır yolla */}
      <input type="hidden" name={name} value={urls.join("\n")} />

      {urls.length > 0 && (
        <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {urls.map((u, i) => (
            <li
              key={u + i}
              className="group relative aspect-square overflow-hidden rounded-lg border border-brand-200 bg-brand-50"
            >
              <Image
                src={u}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
                unoptimized
              />
              <button
                type="button"
                onClick={() => removeAt(i)}
                aria-label="Bu fotoğrafı kaldır"
                className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-red-600 text-xs font-bold text-white opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label
          htmlFor={inputId}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 ${
            loading ? "cursor-wait opacity-70" : ""
          }`}
        >
          {loading ? (
            <>
              <Spinner />
              <span>
                Yükleniyor
                {progress ? ` ${progress.done}/${progress.total}` : "…"}
              </span>
            </>
          ) : (
            <>
              <span aria-hidden="true">＋</span>
              <span>Fotoğraf ekle</span>
            </>
          )}
        </label>
        <span className="text-[11px] text-brand-500">
          Çoklu seçim yapabilirsin · en fazla 8MB/dosya
        </span>
      </div>

      <input
        id={inputId}
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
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
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand-300 border-t-brand-700"
      aria-hidden="true"
    />
  );
}
