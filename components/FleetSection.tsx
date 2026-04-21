import Image from "next/image";
import Link from "next/link";
import PlaceholderImage from "@/components/PlaceholderImage";
import CardGlow from "@/components/CardGlow";
import { getFleetInfo } from "@/lib/queries";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const HERO_IMAGE = SUPABASE_URL
  ? `${SUPABASE_URL}/storage/v1/object/public/photos/39.jpeg`
  : "";

const MONTHS_TR = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık"
];

function countFreeDaysNext(bookedSet: Set<string>, days: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let free = 0;
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    if (!bookedSet.has(iso)) free += 1;
  }
  return free;
}

export default async function FleetSection() {
  const info = await getFleetInfo();
  if (!info) return null;

  const { showcase, totalUnits, dailyPrice, pricingMap, bookedDates } = info;

  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const override = pricingMap?.[ym];
  const headlinePrice = override && override > 0 ? override : dailyPrice;
  const priceFmt = headlinePrice.toLocaleString("tr-TR");
  const hasSeasonal = Boolean(pricingMap && Object.keys(pricingMap).length > 0);

  const bookedSet = new Set(bookedDates);
  const freeDays30 = countFreeDaysNext(bookedSet, 30);

  return (
    <section
      id="araclarimiz"
      className="relative isolate overflow-hidden bg-stone-50 py-20 dark:bg-brand-900 sm:py-24"
    >
      {/* Arka plan dot pattern — açık modda koyu noktalar, dark modda açık */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.055] dark:opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(18,29,23,1) 1px, transparent 0)",
          backgroundSize: "22px 22px"
        }}
      />

      {/* Arka plan couple glow'ları — "Yolculuğa hazır mısın?" ile uyumlu üçlü
          (sağ üst SAND, orta BRAND, sol alt ROSE) + yumuşak nefes animasyonu */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="glow-breathe absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-gradient-to-br from-sand-300/70 via-sand-200/30 to-transparent blur-3xl dark:from-sand-500/25 dark:via-sand-500/5" />
        <div className="glow-breathe-slow absolute left-1/2 top-1/3 h-[440px] w-[440px] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-300/55 via-brand-200/25 to-transparent blur-3xl dark:from-brand-500/20 dark:via-brand-500/5" />
        <div className="glow-breathe-delayed absolute -left-24 -bottom-20 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-rose-300/60 via-rose-200/25 to-transparent blur-3xl dark:from-rose-500/20 dark:via-rose-500/5" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col items-center gap-3 text-center sm:mb-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200/70 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-700 backdrop-blur dark:border-brand-700/60 dark:bg-brand-800/60 dark:text-brand-200">
            Aracımız
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-4xl md:text-[2.75rem]">
            {totalUnits > 1
              ? "Tek model, premium filo"
              : "Premium karavan deneyimi"}
          </h2>
        </div>

        <article className="group relative mx-auto max-w-5xl overflow-hidden rounded-[32px] border border-stone-200/80 bg-white/90 shadow-card backdrop-blur-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-brand-700/50 dark:bg-brand-900/70 dark:shadow-card-dark">
          {/* Kart içi mini dot pattern — arka sectionla dil birliği */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(18,29,23,1) 1px, transparent 0)",
              backgroundSize: "18px 18px"
            }}
          />

          {/* Kartın kendi couple'ı — sand / brand / rose üçlüsü, hepsi nefes alır */}
          <CardGlow
            tone="sand"
            position="tr"
            size="xl"
            className="glow-breathe"
          />
          <CardGlow
            tone="brand"
            position="bl"
            size="lg"
            className="glow-breathe-slow opacity-85"
          />
          <span
            aria-hidden="true"
            className="glow-breathe-delayed pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-gradient-to-br from-rose-300/75 via-rose-200/30 to-transparent blur-3xl dark:from-rose-500/20 dark:via-rose-500/5"
          />
          {/* GÖRSEL — üstte geniş banner */}
          <div className="relative aspect-[16/9] w-full overflow-hidden sm:aspect-[21/9]">
            {HERO_IMAGE ? (
              <Image
                src={HERO_IMAGE}
                alt={showcase.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 960px"
                className="object-cover transition duration-700 group-hover:scale-[1.04]"
                unoptimized
              />
            ) : (
              <PlaceholderImage label={showcase.name} />
            )}

            {/* Alt gradient — rozetlerin okunurluğu için */}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-brand-900/20 to-transparent" />

            {/* Sol üst: filo rozeti */}
            {totalUnits > 1 && (
              <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path d="M3 12h18" />
                  <path d="M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5" />
                  <circle cx="7" cy="17" r="2" />
                  <circle cx="17" cy="17" r="2" />
                </svg>
                {totalUnits} araçlık filo
              </span>
            )}

            {/* Sağ üst: premium rozeti */}
            <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-sand-400/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-950 shadow">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2l2.39 6.95h7.31l-5.9 4.28 2.26 6.95L12 15.88l-6.06 4.3 2.26-6.95-5.9-4.28h7.31L12 2z" />
              </svg>
              Premium
            </span>

            {/* Sağ alt overlay: fiyat kartı */}
            <div className="absolute bottom-5 right-5 min-w-[180px] rounded-2xl border border-white/20 bg-white/95 px-5 py-3.5 text-right shadow-[0_12px_30px_-8px_rgba(0,0,0,0.35)] backdrop-blur-md dark:border-brand-700/50 dark:bg-brand-900/85">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
                {hasSeasonal ? `${MONTHS_TR[now.getMonth()]} Fiyatı` : "Günlük Fiyat"}
              </p>
              <p className="mt-0.5 font-display text-2xl font-bold tracking-tight text-brand-900 dark:text-white sm:text-[1.75rem]">
                ₺{priceFmt}
                <span className="ml-1 text-xs font-medium text-brand-500 dark:text-brand-300">
                  / gece
                </span>
              </p>
            </div>
          </div>

          {/* ALT İÇERİK — sade meta + CTA */}
          <div className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8 md:p-10">
            <div className="flex flex-col gap-3">
              <h3 className="font-display text-2xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-3xl">
                {showcase.name}
              </h3>

              {/* Mini meta: müsaitlik + fırsat rozeti */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200">
                  <span className="relative inline-flex h-2 w-2">
                    <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-emerald-500/70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  {freeDays30 === 30
                    ? "Önümüzdeki 30 gün tamamen müsait"
                    : freeDays30 > 0
                      ? `Önümüzdeki 30 günde ${freeDays30} gün müsait`
                      : "Yoğun dönem — takvimi kontrol et"}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_6px_16px_-6px_rgba(244,63,94,0.55)]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />
                  </svg>
                  Fırsatı kaçırma
                </span>
              </div>
            </div>

            <Link
              href="/karavanlar/sg4"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-brand-600 to-brand-700 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(45,82,65,0.6)] transition hover:from-brand-700 hover:to-brand-800 hover:shadow-[0_14px_34px_-10px_rgba(45,82,65,0.7)] dark:from-brand-500 dark:to-brand-700"
            >
              Detaylar & Rezervasyon
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 transition group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m13 5 7 7-7 7" />
              </svg>
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}

