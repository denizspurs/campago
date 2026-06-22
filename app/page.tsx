import Link from "next/link";
import Hero from "@/components/Hero";
import FleetSection from "@/components/FleetSection";
import Testimonials from "@/components/Testimonials";
import BlogSection from "@/components/BlogSection";
import { getWhatsAppUrl } from "@/lib/contact";
import { getRoadStoriesSectionEnabled } from "@/lib/queries";

const WHATSAPP_URL = getWhatsAppUrl(
  "Merhaba Campago, SG4 karavan hakkında bilgi almak istiyorum."
);

type FeatureTone = "sand" | "brand" | "sky" | "rose";

const features: {
  title: string;
  desc: string;
  tone: FeatureTone;
  icon: React.ReactNode;
}[] = [
  {
    tone: "brand",
    title: "Tam Sigorta & Yol Yardım",
    desc: "Kasko, trafik sigortası ve 7/24 yol yardım tüm kiralamalara dahildir.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
      >
        <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    )
  },
  {
    tone: "sand",
    title: "Tam Donanımlı Karavanlar",
    desc: "Mutfak, duş, WC, güneş paneli — yola çıkmak için her şey hazır.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
      >
        <path d="M12 2v4" />
        <path d="M5 10h14l-1.5 10h-11Z" />
        <path d="M8 14h8" />
        <path d="M8 18h5" />
      </svg>
    )
  },
  {
    tone: "sky",
    title: "İstanbul'dan Yola",
    desc: "Başakşehir ofisimizden teslim alabilir, İstanbul içinde buluşabilirsiniz.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
      >
        <path d="M12 22s-7-6.2-7-12a7 7 0 1 1 14 0c0 5.8-7 12-7 12Z" />
        <circle cx="12" cy="10" r="2.6" />
      </svg>
    )
  },
  {
    tone: "rose",
    title: "Kolay Rezervasyon",
    desc: "Online takvim, şeffaf fiyat, WhatsApp üzerinden hızlı onay.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
      >
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M3 10h18" />
        <path d="M7 15h3" />
      </svg>
    )
  }
];

const FEATURE_TONE_MAP: Record<
  FeatureTone,
  {
    wrap: string;
    icon: string;
    title: string;
    glowTr: string;
    glowBl: string;
  }
> = {
  sand: {
    wrap: "from-sand-50 to-white dark:from-sand-900/25 dark:to-brand-900/70",
    icon: "bg-gradient-to-br from-sand-500 to-sand-700 text-white",
    title: "from-sand-600 to-amber-700 dark:from-sand-200 dark:to-amber-200",
    glowTr:
      "from-sand-300/90 via-sand-200/40 to-transparent dark:from-sand-500/25 dark:via-sand-500/5",
    glowBl:
      "from-amber-200/70 via-amber-100/30 to-transparent dark:from-amber-500/15 dark:via-amber-500/5"
  },
  brand: {
    wrap: "from-brand-50 to-white dark:from-brand-800/40 dark:to-brand-900/70",
    icon: "bg-gradient-to-br from-brand-600 to-brand-800 text-white",
    title:
      "from-brand-700 to-emerald-700 dark:from-brand-200 dark:to-emerald-200",
    glowTr:
      "from-brand-300/90 via-brand-200/40 to-transparent dark:from-brand-500/25 dark:via-brand-500/5",
    glowBl:
      "from-emerald-200/65 via-emerald-100/30 to-transparent dark:from-emerald-500/15 dark:via-emerald-500/5"
  },
  sky: {
    wrap: "from-sky-50 to-white dark:from-sky-900/25 dark:to-brand-900/70",
    icon: "bg-gradient-to-br from-sky-500 to-sky-700 text-white",
    title: "from-sky-600 to-indigo-600 dark:from-sky-200 dark:to-indigo-200",
    glowTr:
      "from-sky-300/90 via-sky-200/40 to-transparent dark:from-sky-500/25 dark:via-sky-500/5",
    glowBl:
      "from-indigo-200/65 via-indigo-100/30 to-transparent dark:from-indigo-500/15 dark:via-indigo-500/5"
  },
  rose: {
    wrap: "from-rose-50 to-white dark:from-rose-900/20 dark:to-brand-900/70",
    icon: "bg-gradient-to-br from-rose-500 to-rose-700 text-white",
    title: "from-rose-600 to-amber-600 dark:from-rose-200 dark:to-amber-200",
    glowTr:
      "from-rose-300/85 via-rose-200/40 to-transparent dark:from-rose-500/20 dark:via-rose-500/5",
    glowBl:
      "from-amber-200/65 via-amber-100/25 to-transparent dark:from-amber-500/15 dark:via-amber-500/5"
  }
};

export default async function HomePage() {
  const roadStoriesEnabled = await getRoadStoriesSectionEnabled();

  return (
    <>
      <Hero />

      <FleetSection />

      <Testimonials />

      {roadStoriesEnabled && <BlogSection />}

      {/* =============== NEDEN BİZ? =============== */}
      <section className="relative isolate overflow-hidden bg-white py-16 dark:bg-brand-900 sm:py-20">
        {/* Arka plan parıltıları */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute -left-24 top-10 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-sand-200/65 via-sand-100/25 to-transparent blur-3xl dark:from-sand-500/15 dark:via-sand-500/5" />
          <div className="absolute right-[-10%] top-1/2 h-[480px] w-[480px] rounded-full bg-gradient-to-br from-brand-200/60 via-brand-100/25 to-transparent blur-3xl dark:from-brand-500/15 dark:via-brand-500/5" />
          <div className="absolute left-1/3 bottom-0 h-[360px] w-[360px] rounded-full bg-gradient-to-br from-sky-200/55 via-sky-100/25 to-transparent blur-3xl dark:from-sky-500/15 dark:via-sky-500/5" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brand-500 dark:text-brand-300">
              Neden Biz?
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-4xl">
              Yolculuğunuz,
              <br />
              <span className="bg-gradient-to-r from-brand-600 via-brand-700 to-emerald-700 bg-clip-text text-transparent dark:from-brand-300 dark:via-sand-300 dark:to-emerald-300">
                bizim tutkumuz.
              </span>
            </h2>
            <p className="mt-3 text-sm text-brand-700 dark:text-brand-200 sm:text-base">
              Ekipman, sigorta, destek… En ince detayı düşündük ki sen sadece
              yolun tadını çıkar.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => {
              const tone = FEATURE_TONE_MAP[f.tone];
              return (
                <article
                  key={f.title}
                  className={`group relative overflow-hidden rounded-3xl border border-stone-200 bg-gradient-to-br ${tone.wrap} p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-card dark:border-brand-700/50 dark:shadow-none dark:hover:shadow-card-dark`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-gradient-to-br ${tone.glowTr} blur-3xl`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -left-20 -bottom-20 h-52 w-52 rounded-full bg-gradient-to-br ${tone.glowBl} blur-3xl opacity-75`}
                  />

                  {/* Numara filigranı */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-3 font-display text-5xl font-black leading-none text-brand-900/5 dark:text-white/10"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <div className="relative">
                    <div
                      className={`grid h-11 w-11 place-items-center rounded-2xl shadow-sm transition group-hover:scale-105 ${tone.icon}`}
                    >
                      {f.icon}
                    </div>
                    <h3
                      className={`mt-4 bg-gradient-to-r ${tone.title} bg-clip-text font-display text-base font-bold tracking-tight text-transparent sm:text-lg`}
                    >
                      {f.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-brand-800/90 dark:text-brand-100/85">
                      {f.desc}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =============== CTA · YOLCULUĞUNA HAZIR MISIN? =============== */}
      <section className="relative mx-auto my-16 max-w-6xl px-4 sm:px-6">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 px-6 py-12 text-white shadow-card dark:shadow-card-dark sm:px-10 sm:py-16">
          {/* Dot pattern */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.1]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "22px 22px"
            }}
          />

          {/* Dekoratif glow'lar */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-sand-400/30 blur-3xl" />
            <div className="absolute -left-24 -bottom-24 h-[360px] w-[360px] rounded-full bg-rose-500/25 blur-3xl" />
            <div className="absolute top-1/2 left-1/3 h-[280px] w-[280px] -translate-y-1/2 rounded-full bg-brand-400/20 blur-3xl" />
          </div>

          {/* Karartma altı */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-900/10 via-transparent to-brand-950/30"
          />

          <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between md:gap-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white backdrop-blur-md">
                <span className="relative inline-flex h-2 w-2">
                  <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-sand-300/80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-sand-300" />
                </span>
                Hemen Yola Çık
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl md:text-5xl">
                Yolculuğuna
                <br />
                <span className="bg-gradient-to-r from-sand-200 via-sand-300 to-amber-200 bg-clip-text text-transparent">
                  hazır mısın?
                </span>
              </h2>
              <p className="mt-4 max-w-xl text-base text-brand-50/85 sm:text-lg sm:leading-relaxed">
                Takvimden uygun tarihleri seç, fiyatı anında gör, WhatsApp
                üzerinden tek mesajla rezervasyonunu tamamla. Gerisi sana
                kalmış.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-end">
              <Link
                href="/karavanlar/sg4"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-sand-400 to-sand-500 px-6 py-3.5 text-sm font-semibold text-brand-900 shadow-[0_14px_34px_-12px_rgba(212,183,115,0.75)] transition hover:-translate-y-0.5 hover:from-sand-300 hover:to-sand-400"
              >
                Rezerve Et
                <span aria-hidden="true">→</span>
              </Link>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="h-4 w-4 text-emerald-300"
                >
                  <path d="M20 3.5A11.5 11.5 0 0 0 3 18.2L2 22l3.9-1A11.5 11.5 0 1 0 20 3.5zm-8.5 18a9.5 9.5 0 0 1-4.8-1.3l-.3-.2-2.3.6.6-2.2-.2-.4A9.5 9.5 0 1 1 11.5 21.5zm5.3-7.1c-.3-.1-1.7-.8-1.9-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.8 7.8 0 0 1-3.8-3.3c-.3-.5.3-.5.8-1.6a.5.5 0 0 0 0-.5c0-.1-.6-1.4-.8-1.9s-.4-.4-.5-.4H8.3a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.6 4 5.2 5.2 0 0 0 2.3.5 3.9 3.9 0 0 0 2.6-1.1 3.2 3.2 0 0 0 .7-2c0-.1-.1-.2-.3-.3z" />
                </svg>
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
