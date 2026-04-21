import Image from "next/image";
import Link from "next/link";
import PlaceholderImage from "@/components/PlaceholderImage";
import CardGlow from "@/components/CardGlow";
import type { Caravan, PricingMap, SpecialPriceRange } from "@/lib/types";
import BookingWidget from "./BookingWidget";
import ExperienceSection from "./ExperienceSection";

type Props = {
  showcase: Caravan;
  dailyPrice: number;
  totalUnits: number;
  bookedDates: string[];
  pricingMap?: PricingMap;
  specialPrices?: SpecialPriceRange[];
  whatsappNumber: string;
};

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const photoUrl = (name: string) =>
  SUPABASE_URL
    ? `${SUPABASE_URL}/storage/v1/object/public/photos/${name}`
    : "";

const MONTH_NAMES = [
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

function freeDaysNext30(bookedDates: string[]): number {
  const set = new Set(bookedDates);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let free = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    if (!set.has(iso)) free++;
  }
  return free;
}

export default function CaravanDetail({
  showcase,
  dailyPrice,
  totalUnits,
  bookedDates,
  pricingMap,
  specialPrices,
  whatsappNumber
}: Props) {
  // Dinamik bu ay fiyatı — özel tarih varsa o öncelikli
  const now = new Date();
  const todayISO = now.toISOString().slice(0, 10);
  const activeSpecial =
    specialPrices?.find((s) => todayISO >= s.start && todayISO <= s.end) ??
    null;
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthPrice = activeSpecial?.price ?? pricingMap?.[monthKey] ?? dailyPrice;
  const monthPriceFmt = monthPrice.toLocaleString("tr-TR");
  const monthLabel = activeSpecial
    ? activeSpecial.label?.trim() || "Özel Tarih"
    : MONTH_NAMES[now.getMonth()];

  const freeDays = freeDaysNext30(bookedDates);

  // Hero mozaik için sabit resimler (patron tercihi)
  const heroMain = photoUrl("39.jpeg");
  const heroSide1 = photoUrl("35.jpeg");
  const heroSide2 = photoUrl("31.jpeg");

  return (
    <article className="relative overflow-hidden bg-stone-50 dark:bg-brand-950">
      {/* Arka plan dekorları */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[900px] overflow-hidden"
      >
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-brand-200/50 blur-3xl dark:bg-brand-700/20" />
        <div className="absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-sand-200/60 blur-3xl dark:bg-sand-700/20" />
        <div className="absolute top-96 left-0 h-[360px] w-[360px] rounded-full bg-rose-100/60 blur-3xl dark:bg-rose-500/10" />
      </div>

      {/* Üst bar */}
      <div className="relative mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Link
          href="/#araclarimiz"
          className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-brand-800 backdrop-blur transition hover:border-brand-300 hover:bg-white dark:border-brand-700/60 dark:bg-brand-900/70 dark:text-brand-100 dark:hover:bg-brand-800"
        >
          <span aria-hidden="true">←</span> Ana sayfaya dön
        </Link>
      </div>

      {/* ============== HERO — editöryel mozaik ============== */}
      <section className="relative mx-auto mt-6 max-w-7xl px-4 sm:mt-10 sm:px-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7">
          {/* SOL — Büyük görsel kart */}
          <div className="relative lg:col-span-7 lg:h-full">
            <div className="relative overflow-hidden rounded-[28px] shadow-card dark:shadow-card-dark sm:rounded-[32px] lg:h-full">
              <div className="relative aspect-[5/4] w-full sm:aspect-[16/11] lg:aspect-auto lg:h-full">
                {heroMain ? (
                  <Image
                    src={heroMain}
                    alt={showcase.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <PlaceholderImage tone="dark" label={showcase.name} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/15 to-transparent" />
              </div>

              {/* Üst rozetler */}
              <div className="absolute left-5 right-5 top-5 flex flex-wrap items-center justify-between gap-2 sm:left-7 sm:right-7 sm:top-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sand-400/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-950 shadow-lg shadow-black/10">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="currentColor"
                  >
                    <path d="M12 2l2.39 6.95h7.31l-5.9 4.28 2.26 6.95L12 15.88l-6.06 4.3 2.26-6.95-5.9-4.28h7.31L12 2z" />
                  </svg>
                  Premium edisyon
                </span>
                {totalUnits > 1 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
                    <span className="relative inline-flex h-2 w-2">
                      <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-emerald-400/80" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    {totalUnits} araçlık filo
                  </span>
                )}
              </div>

              {/* Floating fiyat kartı */}
              <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7">
                <div className="glass flex items-center justify-between gap-4 rounded-2xl p-4 sm:p-5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700 dark:text-brand-200">
                      {monthLabel} Fiyatı
                    </p>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="font-display text-2xl font-extrabold tracking-tight text-brand-900 dark:text-white sm:text-3xl">
                        ₺{monthPriceFmt}
                      </span>
                      <span className="text-xs font-medium text-stone-500 dark:text-brand-200/80">
                        / gece
                      </span>
                    </div>
                  </div>
                  <Link
                    href="#takvim"
                    className="inline-flex flex-none items-center gap-1.5 rounded-full bg-brand-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-800 dark:bg-white dark:text-brand-900 dark:hover:bg-brand-50"
                  >
                    Takvime in
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* SAĞ — İçerik + 2 küçük resim */}
          <div className="flex flex-col gap-5 lg:col-span-5 lg:gap-7">
            {/* Metin kartı */}
            <div className="relative flex flex-1 flex-col justify-between gap-6 overflow-hidden rounded-[28px] border border-stone-200/70 bg-white/85 p-6 shadow-card backdrop-blur dark:border-brand-700/40 dark:bg-brand-900/70 dark:shadow-card-dark sm:p-8">
              <CardGlow tone="brand" position="tr" size="lg" />
              <CardGlow tone="sand" position="bl" size="md" className="opacity-70" />

              <div className="relative">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-600 dark:text-brand-300">
                  Campago · SG4 Serisi
                </p>
                <h1 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.05] tracking-tightest text-brand-900 dark:text-white sm:text-5xl">
                  {showcase.name}
                </h1>
                <p className="mt-4 text-[15px] leading-relaxed text-stone-600 dark:text-brand-100/85">
                  Dört kişilik oturma düzeni, üç parçalı yatak sistemi ve
                  mutfak-banyo donanımıyla yolculuğu konforlu bir eve
                  dönüştüren premium karavan deneyimi.
                </p>
              </div>

              {/* CTA'lar */}
              <div className="relative flex flex-col gap-2 sm:flex-row sm:gap-3">
                <Link
                  href="#takvim"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 dark:bg-white dark:text-brand-900 dark:hover:bg-brand-50"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="16" rx="2.5" />
                    <path d="M3 10h18" />
                    <path d="M8 3v4M16 3v4" />
                  </svg>
                  Rezerve Et
                </Link>
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    `Merhaba, ${showcase.name} hakkında bilgi almak istiyorum.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-brand-900 transition hover:border-brand-400 hover:bg-stone-50 dark:border-brand-700 dark:bg-brand-900/60 dark:text-brand-100 dark:hover:border-brand-500 dark:hover:bg-brand-800"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 text-emerald-600"
                    fill="currentColor"
                  >
                    <path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2Zm5.7 14.3c-.2.6-1.3 1.2-1.8 1.2-.5.1-1.1.1-1.8-.1-1.6-.5-3.3-1.5-4.6-2.9a8 8 0 0 1-1.7-2.7c-.4-.8-.2-1.6.1-2 .2-.3.5-.5.8-.5h.5c.2 0 .4 0 .5.3.2.4.7 1.5.7 1.6.1.1.1.3 0 .4l-.3.4-.3.4c-.1.1-.2.3-.1.4.1.3.6 1 1.3 1.7.9.8 1.6 1.1 1.9 1.2.2.1.4.1.5-.1l.7-.8c.2-.2.4-.2.5-.1.3.1 1.5.7 1.8.8.2.1.4.2.5.3.1.1 0 .6-.2 1.2Z" />
                  </svg>
                  WhatsApp
                </a>
              </div>
            </div>

            {/* 2 küçük mozaik resim */}
            <div className="grid grid-cols-2 gap-5 lg:gap-7">
              {[heroSide1, heroSide2].map((src, i) =>
                src ? (
                  <div
                    key={src + i}
                    className="relative aspect-[1/1] overflow-hidden rounded-[22px] ring-1 ring-stone-200 dark:ring-brand-700/40"
                  >
                    <Image
                      src={src}
                      alt={`${showcase.name} - ${i + 1}`}
                      fill
                      sizes="(max-width: 1024px) 50vw, 22vw"
                      className="object-cover transition duration-700 hover:scale-[1.04]"
                      unoptimized
                    />
                  </div>
                ) : null
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============ Ana içerik: Sol özet + Sağ takvim ============ */}
      <section
        id="takvim"
        className="relative mx-auto max-w-7xl scroll-mt-24 px-4 pb-20 pt-14 sm:px-6 sm:pt-20"
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
          {/* SOL — Canlı müsaitlik + Nasıl rezerve edilir? */}
          <div className="min-w-0">
            {/* Canlı müsaitlik şeridi */}
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200/60 bg-emerald-50/80 px-5 py-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
              <span className="relative inline-flex h-2.5 w-2.5 flex-none">
                <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              <p className="text-sm text-emerald-900 dark:text-emerald-100">
                <span className="font-semibold">Canlı müsaitlik:</span> önümüzdeki
                30 günün{" "}
                <span className="font-bold">{freeDays} günü</span> boş. Takvimden
                hemen rezerve et.
              </p>
            </div>

            {/* Nasıl rezerve edilir? */}
            <div className="mt-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brand-500 dark:text-brand-300">
                Adım adım
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-3xl">
                Nasıl rezerve edilir?
              </h2>

              <ol className="mt-6 grid gap-4 sm:grid-cols-3">
                <StepCard
                  step="01"
                  title="Tarih seç"
                  body="Sağdaki takvimden uygun tarih aralığını seçin. Dolu günler otomatik olarak devre dışı."
                  tone="sand"
                />
                <StepCard
                  step="02"
                  title="WhatsApp'tan yaz"
                  body="Seçtiğiniz tarihler ve toplam tutar otomatik oluşturulur; tek tıkla bize iletin."
                  tone="brand"
                />
                <StepCard
                  step="03"
                  title="Aracı teslim al"
                  body="Rezervasyon onaylandıktan sonra, belirlenen saat ve lokasyonda anahtarı teslim alın."
                  tone="sky"
                />
              </ol>
            </div>

            {/* Kapanış CTA */}
            <div className="relative mt-16 overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 p-8 text-white shadow-card dark:shadow-card-dark sm:p-12">
              <div
                aria-hidden="true"
                className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-sand-400/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-brand-400/15 blur-3xl"
              />
              <div className="relative">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-sand-300">
                  Hazır mısın?
                </p>
                <h3 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                  Yanındaki takvimden tarih seç,
                  <br className="hidden sm:inline" /> WhatsApp&apos;tan
                  haberleşelim.
                </h3>
                <p className="mt-4 max-w-xl text-sm text-brand-50/80 sm:text-base">
                  Bu ayın günlük fiyatı{" "}
                  <span className="font-semibold text-white">
                    ₺{monthPriceFmt}
                  </span>
                  . Tarih seçtiğinde toplam tutar ve aylara göre kırılım otomatik
                  hesaplanır.
                </p>
              </div>
            </div>
          </div>

          {/* SAĞ — Sticky takvim */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <BookingWidget
              specialPrices={specialPrices}
              caravanName={showcase.name}
              dailyPrice={dailyPrice}
              pricingMap={pricingMap}
              bookedDates={bookedDates}
              whatsappNumber={whatsappNumber}
            />
          </aside>
        </div>
      </section>

      {/* ============ 5 Detaylı kart — zebra layout ============ */}
      <ExperienceSection />
    </article>
  );
}

/* ----------------------------- StepCard ----------------------------- */

type StepTone = "brand" | "sand" | "sky" | "rose" | "emerald";

function StepCard({
  step,
  title,
  body,
  tone = "brand"
}: {
  step: string;
  title: string;
  body: string;
  tone?: StepTone;
}) {
  return (
    <li className="group relative overflow-hidden rounded-2xl border border-stone-200/70 bg-white/80 p-5 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-card dark:border-brand-700/40 dark:bg-brand-900/60 dark:hover:shadow-card-dark sm:p-6">
      <CardGlow tone={tone} position="tr" size="md" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -top-6 font-display text-6xl font-extrabold leading-none text-stone-100 dark:text-brand-800/60"
      >
        {step}
      </span>
      <div className="relative">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
          Adım {step}
        </p>
        <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-brand-900 dark:text-brand-50">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-brand-100/80">
          {body}
        </p>
      </div>
    </li>
  );
}
