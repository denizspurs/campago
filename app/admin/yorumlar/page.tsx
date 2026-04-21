import Link from "next/link";
import { getTestimonials } from "@/lib/queries";
import TestimonialForm from "./TestimonialForm";
import DeleteTestimonialButton from "./DeleteTestimonialButton";

export const metadata = {
  title: "Yorum Yönetimi"
};

export const dynamic = "force-dynamic";

/**
 * Yorum yönetim arayüzü şu an devre dışı.
 * Ana sayfadaki marquee ve Supabase tarafındaki `testimonials` tablosu
 * çalışmaya devam ediyor; sadece bu sayfadan manuel ekle/sil kapalı.
 * Tekrar aktif etmek için aşağıdaki flag'i `true` yapman yeterli.
 */
const MANAGEMENT_ENABLED = false;

function Stars({ count }: { count: number }) {
  const safe = Math.max(0, Math.min(5, count ?? 0));
  return (
    <div className="flex gap-0.5 text-sand-500" aria-label={`${safe} yıldız`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} aria-hidden="true">
          {i < safe ? "★" : "☆"}
        </span>
      ))}
    </div>
  );
}

export default async function YorumYonetimPage() {
  // Sistem çalışır durumda kalsın diye yorumları yine çekiyoruz;
  // sadece sayaç göstermek için kullanıyoruz.
  const testimonials = await getTestimonials();

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="text-sm text-brand-700 hover:text-brand-900"
          >
            ← Panele dön
          </Link>
          <h1 className="mt-1 text-3xl font-bold text-brand-900 sm:text-4xl">
            Yorum Yönetimi
          </h1>
          <p className="mt-2 text-sm text-brand-800/80">
            Yeni müşteri yorumu ekle veya mevcutları sil. Tüm işlemler doğrudan
            Supabase
            <code className="mx-1 rounded bg-brand-50 px-1.5 py-0.5 text-xs">
              testimonials
            </code>
            tablosuna yazar.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          {MANAGEMENT_ENABLED ? (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              🟢 Aktif
            </span>
          ) : (
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
              ⏸ Deaktif
            </span>
          )}
        </div>
      </div>

      {!MANAGEMENT_ENABLED ? (
        <DeactivatedCard count={testimonials.length} />
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <TestimonialForm />
          </div>

          <div className="lg:col-span-3 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-brand-900">
                Mevcut Yorumlar
              </h2>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {testimonials.length} yorum
              </span>
            </div>

            {testimonials.length === 0 ? (
              <div className="grid place-items-center rounded-xl border border-dashed border-brand-200 p-10 text-center text-sm text-brand-700">
                Henüz yorum yok. Soldaki formla ilkini ekle.
              </div>
            ) : (
              <ul className="divide-y divide-brand-100">
                {testimonials.map((t) => {
                  const initials = t.name
                    .split(/\s+/)
                    .filter(Boolean)
                    .map((w) => w[0]?.toUpperCase() ?? "")
                    .join("")
                    .slice(0, 2);

                  return (
                    <li
                      key={t.id}
                      className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div
                        className="grid h-12 w-12 flex-none place-items-center rounded-full bg-brand-600 text-sm font-bold text-white"
                        aria-hidden="true"
                      >
                        {initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="text-sm font-semibold text-brand-900">
                            {t.name}
                          </p>
                          <Stars count={t.rating} />
                        </div>
                        <p className="mt-0.5 text-xs text-brand-600">
                          {t.route || "—"}
                        </p>
                        <p className="mt-2 line-clamp-3 text-sm text-brand-800/90">
                          {t.comment}
                        </p>
                      </div>

                      <div className="flex-none">
                        <DeleteTestimonialButton id={t.id} name={t.name} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function DeactivatedCard({ count }: { count: number }) {
  return (
    <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-6 p-8 sm:flex-row sm:items-start">
        <div className="grid h-16 w-16 flex-none place-items-center rounded-2xl bg-slate-100 text-3xl">
          ⏸
        </div>

        <div className="flex-1">
          <h2 className="text-2xl font-bold text-brand-900">
            Yorum Yönetimi Şu An Deaktif
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-brand-800/90">
            Müşteri yorumları sistemi çalışmaya devam ediyor — ana sayfadaki
            yorum bölümü Supabase&apos;deki{" "}
            <code className="rounded bg-brand-50 px-1.5 py-0.5 text-xs">
              testimonials
            </code>{" "}
            tablosundan canlı veri çekiyor. Şu an için sadece bu sayfadan
            manuel olarak yorum ekleme ve silme kapatıldı.
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-3 sm:max-w-md">
            <div className="rounded-xl border border-brand-100 bg-brand-50/40 p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                Mevcut yorum
              </dt>
              <dd className="mt-1 text-xl font-bold text-brand-900">{count}</dd>
            </div>
            <div className="rounded-xl border border-brand-100 bg-brand-50/40 p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                Sitedeki durum
              </dt>
              <dd className="mt-1 text-xl font-bold text-emerald-700">
                🟢 Canlı
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Aktif etmek için kodda MANAGEMENT_ENABLED değerini true yap."
              className="cursor-not-allowed rounded-full bg-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600"
            >
              Yönetimi Aktif Et
            </button>
            <Link
              href="/admin"
              className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              ← Panele dön
            </Link>
          </div>

          <p className="mt-5 text-xs text-brand-600">
            Geri açmak için{" "}
            <code className="rounded bg-brand-50 px-1.5 py-0.5">
              app/admin/yorumlar/page.tsx
            </code>{" "}
            dosyasındaki{" "}
            <code className="rounded bg-brand-50 px-1.5 py-0.5">
              MANAGEMENT_ENABLED
            </code>{" "}
            değerini{" "}
            <code className="rounded bg-brand-50 px-1.5 py-0.5">true</code>{" "}
            yapman yeterli.
          </p>
        </div>
      </div>
    </div>
  );
}
