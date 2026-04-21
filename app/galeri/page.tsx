import type { Metadata } from "next";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import PhotoGalleryGrid from "./PhotoGalleryGrid";

export const metadata: Metadata = {
  title: "Galeri",
  description:
    "Karavanlarımız, iç tasarımları, ekipmanları ve yolculuk anılarından kareler."
};

export const dynamic = "force-dynamic";

type LoadResult =
  | { ok: true; images: string[] }
  | { ok: false; reason: string };

/**
 * Supabase Storage `photos` bucket'ının kökündeki tüm görselleri listeler.
 * Admin tarafındaki karavan/blog upload'ları `caravans/` ve `blogs/`
 * ALT klasörlerine yazdığı için kökteki dosyalar = galeri fotoğrafları.
 */
async function loadGalleryPhotos(): Promise<LoadResult> {
  const supabase = createClient();

  const { data, error } = await supabase.storage.from("photos").list("", {
    limit: 1000,
    sortBy: { column: "name", order: "asc" }
  });

  if (error) {
    console.error("[galeri] storage list hatası:", error);
    return { ok: false, reason: error.message };
  }

  if (!data) {
    return { ok: false, reason: "Storage boş yanıt döndürdü." };
  }

  const imageFiles = data.filter(
    (f) =>
      f.id !== null &&
      /\.(jpe?g|png|webp|avif|gif)$/i.test(f.name) &&
      // favicon.* dosyaları galeriye dahil edilmez
      !/^favicon/i.test(f.name)
  );

  imageFiles.sort((a, b) => {
    const na = parseInt(a.name.match(/^\d+/)?.[0] ?? "", 10);
    const nb = parseInt(b.name.match(/^\d+/)?.[0] ?? "", 10);
    if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) {
      return na - nb;
    }
    return a.name.localeCompare(b.name, "tr");
  });

  const urls = imageFiles.map(
    (f) => supabase.storage.from("photos").getPublicUrl(f.name).data.publicUrl
  );

  return { ok: true, images: urls };
}

export default async function GaleriPage() {
  const result = await loadGalleryPhotos();
  const images = result.ok ? result.images : [];
  const reason = result.ok ? null : result.reason;

  // Banner arka planı için ilk 8 fotoğraf mozaiği
  const bannerImages = images.slice(0, 8);

  return (
    <>
      {/* =============== HERO BANNER =============== */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 text-white dark:from-brand-950 dark:via-brand-900 dark:to-black">
        {/* Arka plan foto mozaiği — çok düşük opaklık */}
        {bannerImages.length > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-4 gap-0.5 opacity-[0.18] sm:grid-cols-8"
          >
            {bannerImages.concat(bannerImages).slice(0, 16).map((src, i) => (
              <div key={i} className="relative overflow-hidden">
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 25vw, 12.5vw"
                  className="object-cover"
                  unoptimized
                />
              </div>
            ))}
          </div>
        )}

        {/* Dekoratif çoklu glow — alev alev */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/4 h-[420px] w-[420px] rounded-full bg-sand-400/25 blur-3xl" />
          <div className="absolute top-1/3 right-0 h-[360px] w-[360px] rounded-full bg-rose-500/20 blur-3xl" />
          <div className="absolute -bottom-20 left-0 h-[380px] w-[380px] rounded-full bg-brand-400/25 blur-3xl" />
        </div>

        {/* Üstten ve alttan hafif karartma → okunurluk */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-brand-950/70 via-brand-900/30 to-brand-950/80"
        />

        <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-5 px-4 py-20 sm:px-6 sm:py-28 md:py-32">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white backdrop-blur-md">
            <span className="relative inline-flex h-2 w-2">
              <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-sand-300/80" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sand-300" />
            </span>
            Galeri
          </span>

          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tightest sm:text-6xl md:text-7xl">
            Yolun kareleri
          </h1>

          <p className="max-w-2xl text-base text-brand-50/85 sm:text-lg sm:leading-relaxed">
            Karavanlarımızın iç tasarımından konaklama noktalarımıza, yol
            anılarımızdan ekipman detaylarına… Her bir kare, bir sonraki
            yolculuğunuz için bir davet.
          </p>

          {images.length > 0 && (
            <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md ring-1 ring-white/20">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5 text-sand-300"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.5-3.5a2 2 0 0 0-2.8 0L5 21" />
              </svg>
              {images.length} fotoğraf · tıklayınca büyütür
            </div>
          )}
        </div>

        {/* Banner alt geçiş — yumuşak fade */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-stone-50 dark:to-brand-950"
        />
      </section>

      {/* =============== GALERİ GRID =============== */}
      <section className="relative isolate overflow-hidden py-14 sm:py-20">
        {/* Arka duvar — dağınık gradient parıltıları */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-sand-300/70 via-sand-200/30 to-transparent blur-3xl dark:from-sand-500/20 dark:via-sand-500/5" />
          <div className="absolute right-[-10%] top-1/3 h-[480px] w-[480px] rounded-full bg-gradient-to-br from-brand-300/60 via-brand-200/25 to-transparent blur-3xl dark:from-brand-500/20 dark:via-brand-500/5" />
          <div className="absolute left-1/3 top-2/3 h-[380px] w-[380px] -translate-x-1/2 rounded-full bg-gradient-to-br from-rose-200/60 via-rose-100/25 to-transparent blur-3xl dark:from-rose-500/15 dark:via-rose-500/5" />
          <div className="absolute right-1/4 bottom-0 h-[360px] w-[360px] rounded-full bg-gradient-to-br from-sky-200/60 via-sky-100/25 to-transparent blur-3xl dark:from-sky-500/15 dark:via-sky-500/5" />
          <div className="absolute -left-20 bottom-10 h-[320px] w-[320px] rounded-full bg-gradient-to-br from-amber-200/50 via-amber-100/20 to-transparent blur-3xl dark:from-amber-500/15 dark:via-amber-500/5" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          {images.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-brand-200 bg-white p-10 text-brand-700 dark:border-brand-700 dark:bg-brand-900 dark:text-brand-100">
              <p className="text-lg font-semibold text-brand-900 dark:text-brand-50">
                Henüz galeri fotoğrafı listelenemedi.
              </p>
              <p className="mt-2 text-sm text-brand-700 dark:text-brand-200">
                Bu genellikle dosyalar eksik olduğu için değil, Supabase
                Storage&apos;daki{" "}
                <strong>
                  <code className="rounded bg-brand-50 px-1.5 py-0.5 dark:bg-brand-800">
                    storage.objects
                  </code>{" "}
                  tablosu için{" "}
                  <code className="rounded bg-brand-50 px-1.5 py-0.5 dark:bg-brand-800">
                    anon
                  </code>{" "}
                  rolüne SELECT policy&apos;si verilmediği
                </strong>{" "}
                için olur.
              </p>

              {reason && (
                <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-mono text-amber-800 dark:border-amber-500/40 dark:bg-amber-900/30 dark:text-amber-100">
                  Supabase mesajı: {reason}
                </p>
              )}

              <div className="mt-5 rounded-lg bg-brand-50 p-4 text-xs text-brand-800 dark:bg-brand-800/70 dark:text-brand-100">
                <p className="font-semibold text-brand-900 dark:text-brand-50">
                  Supabase &rarr; SQL Editor&apos;de tek seferlik çalıştır:
                </p>
                <pre className="mt-2 overflow-x-auto whitespace-pre text-[11px] leading-relaxed">
                  {`create policy "photos_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'photos');`}
                </pre>
              </div>
            </div>
          ) : (
            <PhotoGalleryGrid images={images} />
          )}
        </div>
      </section>
    </>
  );
}
