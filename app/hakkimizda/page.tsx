import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "Campago ekibi ve hikayemiz."
};

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const ABOUT_IMAGE = SUPABASE_URL
  ? `${SUPABASE_URL}/storage/v1/object/public/photos/38.jpeg`
  : "";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || "905555555555";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Merhaba Campago, karavanınız hakkında bilgi almak istiyorum."
)}`;

type ValueTone = "sand" | "brand" | "sky";

const values: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  tone: ValueTone;
}[] = [
  {
    tone: "sand",
    title: "Doğaya Saygı",
    desc: "Leave-no-trace felsefesini benimsiyor, doğa dostu rotaları önceliklendiriyoruz.",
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
        <path d="M12 22V12" />
        <path d="M12 12c5 0 8-3 8-8-5 0-8 3-8 8Z" />
        <path d="M12 14c-4 0-7-2.5-7-7 4 0 7 2.5 7 7Z" />
      </svg>
    )
  },
  {
    tone: "brand",
    title: "Misafir Odaklı",
    desc: "Her misafirimize bir arkadaşımız gibi davranıyor, taleplerini ciddiyetle karşılıyoruz.",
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
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8Z" />
      </svg>
    )
  },
  {
    tone: "sky",
    title: "Güvenilir Ekipman",
    desc: "Filomuzdaki her karavan düzenli bakım ve güvenlik kontrolünden geçer.",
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
  }
];

const VALUE_TONE_MAP: Record<
  ValueTone,
  { wrap: string; icon: string; label: string; glowTr: string; glowBl: string }
> = {
  sand: {
    wrap: "from-sand-50 to-white dark:from-sand-900/30 dark:to-brand-900/60",
    icon: "bg-gradient-to-br from-sand-500 to-sand-700 text-white dark:from-sand-500 dark:to-sand-700",
    label: "from-sand-500 to-amber-600 dark:from-sand-300 dark:to-amber-200",
    glowTr:
      "from-sand-300/80 via-sand-200/40 to-transparent dark:from-sand-500/25 dark:via-sand-500/5",
    glowBl:
      "from-amber-200/60 via-amber-100/25 to-transparent dark:from-amber-500/15 dark:via-amber-500/5"
  },
  brand: {
    wrap: "from-brand-50 to-white dark:from-brand-800/40 dark:to-brand-900/60",
    icon: "bg-gradient-to-br from-brand-600 to-brand-800 text-white dark:from-brand-500 dark:to-brand-700",
    label:
      "from-brand-600 to-emerald-700 dark:from-brand-200 dark:to-emerald-200",
    glowTr:
      "from-brand-300/80 via-brand-200/40 to-transparent dark:from-brand-500/25 dark:via-brand-500/5",
    glowBl:
      "from-emerald-200/60 via-emerald-100/25 to-transparent dark:from-emerald-500/15 dark:via-emerald-500/5"
  },
  sky: {
    wrap: "from-sky-50 to-white dark:from-sky-900/30 dark:to-brand-900/60",
    icon: "bg-gradient-to-br from-sky-500 to-sky-700 text-white dark:from-sky-500 dark:to-sky-700",
    label: "from-sky-500 to-indigo-600 dark:from-sky-300 dark:to-indigo-200",
    glowTr:
      "from-sky-300/80 via-sky-200/40 to-transparent dark:from-sky-500/20 dark:via-sky-500/5",
    glowBl:
      "from-indigo-200/60 via-indigo-100/25 to-transparent dark:from-indigo-500/15 dark:via-indigo-500/5"
  }
};

const stats = [
  { label: "Yıllık tecrübe", value: "6+" },
  { label: "Mutlu misafir", value: "1.2K" },
  { label: "Memnuniyet", value: "%98" },
  { label: "Hizmet alanı", value: "İstanbul" }
];

export default function HakkimizdaPage() {
  return (
    <>
      {/* =============== HERO BANNER =============== */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 text-white dark:from-brand-950 dark:via-brand-900 dark:to-black">
        {/* Arka plan görsel — çok düşük opaklık */}
        {ABOUT_IMAGE && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.22]"
          >
            <Image
              src={ABOUT_IMAGE}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
              priority
              unoptimized
            />
          </div>
        )}

        {/* Dot pattern */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "22px 22px"
          }}
        />

        {/* Dekoratif glow'lar */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/4 h-[420px] w-[420px] rounded-full bg-sand-400/25 blur-3xl" />
          <div className="absolute top-1/3 right-0 h-[360px] w-[360px] rounded-full bg-rose-500/20 blur-3xl" />
          <div className="absolute -bottom-20 left-0 h-[380px] w-[380px] rounded-full bg-brand-400/25 blur-3xl" />
        </div>

        {/* Karartma overlay */}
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
            Hakkımızda
          </span>

          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tightest sm:text-6xl md:text-7xl">
            Özgürlük,
            <br />
            <span className="bg-gradient-to-r from-sand-200 via-sand-300 to-amber-200 bg-clip-text text-transparent">
              tekerlekler üzerinde.
            </span>
          </h1>

          <p className="max-w-2xl text-base text-brand-50/85 sm:text-lg sm:leading-relaxed">
            Campago, İstanbul&apos;dan yola çıkan bir tutkunun adı. Küçük bir
            ekiple başladık, bugün premium SG4 karavanımız ve binlerce mutlu
            misafirle hikayeyi birlikte yazıyoruz.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <Link
              href="/karavanlar/sg4"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-50"
            >
              Karavanı incele
              <span aria-hidden="true">→</span>
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="h-4 w-4 text-emerald-300"
              >
                <path d="M20 3.5A11.5 11.5 0 0 0 3 18.2L2 22l3.9-1A11.5 11.5 0 1 0 20 3.5zm-8.5 18a9.5 9.5 0 0 1-4.8-1.3l-.3-.2-2.3.6.6-2.2-.2-.4A9.5 9.5 0 1 1 11.5 21.5zm5.3-7.1c-.3-.1-1.7-.8-1.9-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.8 7.8 0 0 1-3.8-3.3c-.3-.5.3-.5.8-1.6a.5.5 0 0 0 0-.5c0-.1-.6-1.4-.8-1.9s-.4-.4-.5-.4H8.3a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.6 4 5.2 5.2 0 0 0 2.3.5 3.9 3.9 0 0 0 2.6-1.1 3.2 3.2 0 0 0 .7-2c0-.1-.1-.2-.3-.3z" />
              </svg>
              WhatsApp&apos;tan yaz
            </a>
          </div>
        </div>

        {/* İstatistik şeridi — banner alt kısmında geniş glassmorphism */}
        <div className="relative mx-auto max-w-6xl px-4 pb-10 sm:px-6 sm:pb-14">
          <div className="glass relative overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl sm:p-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-6">
              {stats.map((s) => (
                <div key={s.label} className="text-center sm:text-left">
                  <div className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {s.value}
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-100/80">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Banner alt geçiş */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-b from-transparent to-stone-50 dark:to-brand-950"
        />
      </section>

      {/* =============== HİKAYE =============== */}
      <section className="relative isolate overflow-hidden py-16 sm:py-20">
        {/* Arka plan glow'ları */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -left-24 top-10 h-[380px] w-[380px] rounded-full bg-gradient-to-br from-sand-300/55 via-sand-200/25 to-transparent blur-3xl dark:from-sand-500/15 dark:via-sand-500/5" />
          <div className="absolute right-[-8%] bottom-10 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-brand-300/55 via-brand-200/25 to-transparent blur-3xl dark:from-brand-500/15 dark:via-brand-500/5" />
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-14">
            {/* Görsel */}
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-gradient-to-br from-sand-300/75 via-sand-200/35 to-transparent blur-3xl dark:from-sand-500/25 dark:via-sand-500/5"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-10 -bottom-10 h-56 w-56 rounded-full bg-gradient-to-br from-brand-300/70 via-brand-200/30 to-transparent blur-3xl dark:from-brand-500/25 dark:via-brand-500/5"
              />

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl shadow-card ring-1 ring-stone-200 dark:shadow-card-dark dark:ring-brand-700/50">
                {ABOUT_IMAGE ? (
                  <Image
                    src={ABOUT_IMAGE}
                    alt="Campago ekibi ve karavan"
                    fill
                    sizes="(max-width: 768px) 100vw, 520px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="h-full w-full bg-brand-100 dark:bg-brand-800" />
                )}

                {/* Alt yazı rozeti */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-black/40 px-3.5 py-2.5 text-white backdrop-blur-md">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-sand-200">
                      Baz noktamız
                    </div>
                    <div className="mt-0.5 text-sm font-semibold">
                      Başakşehir · İstanbul
                    </div>
                  </div>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5 text-sand-200"
                    aria-hidden="true"
                  >
                    <path d="M12 22s-7-6.2-7-12a7 7 0 1 1 14 0c0 5.8-7 12-7 12Z" />
                    <circle cx="12" cy="10" r="2.6" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Metin */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brand-500 dark:text-brand-300">
                Hikayemiz
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-4xl">
                Yolda başlayan,
                <br />
                <span className="bg-gradient-to-r from-brand-600 via-brand-700 to-emerald-700 bg-clip-text text-transparent dark:from-brand-300 dark:via-sand-300 dark:to-emerald-300">
                  şehirle buluşan bir tutku.
                </span>
              </h2>

              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-brand-800/90 dark:text-brand-100/90">
                <p>
                  Bir yaz tatilinde başlayan kamp tutkumuz zamanla bir yaşam
                  biçimine dönüştü. Karavanla yaşadığımız özgürlüğü başkalarına
                  da hissettirmek için 2019&apos;da bu yola çıktık.
                </p>
                <p>
                  Bugün <strong>İstanbul merkezli</strong> ekibimizle, şehrin
                  içinden çıkıp doğayla buluşmak isteyen herkese premium karavan
                  deneyimi sunuyoruz. Her rotada yeni bir hikaye yazılmasına
                  ortak oluyoruz.
                </p>
              </div>

              {/* Mini bilgi kartları */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-stone-200 bg-white/70 p-4 backdrop-blur-sm dark:border-brand-700/50 dark:bg-brand-900/60">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
                    Kuruluş
                  </div>
                  <div className="mt-1 font-display text-xl font-bold tracking-tight text-brand-900 dark:text-brand-50">
                    2019
                  </div>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white/70 p-4 backdrop-blur-sm dark:border-brand-700/50 dark:bg-brand-900/60">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
                    Hizmet alanı
                  </div>
                  <div className="mt-1 font-display text-xl font-bold tracking-tight text-brand-900 dark:text-brand-50">
                    Yalnızca İstanbul
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =============== DEĞERLER =============== */}
      <section className="relative isolate overflow-hidden bg-white py-16 dark:bg-brand-900 sm:py-20">
        {/* Arka plan glow'ları */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute -right-24 top-0 h-[360px] w-[360px] rounded-full bg-gradient-to-br from-sand-200/60 via-sand-100/25 to-transparent blur-3xl dark:from-sand-500/15 dark:via-sand-500/5" />
          <div className="absolute -left-20 bottom-0 h-[340px] w-[340px] rounded-full bg-gradient-to-br from-brand-200/60 via-brand-100/25 to-transparent blur-3xl dark:from-brand-500/15 dark:via-brand-500/5" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brand-500 dark:text-brand-300">
              Değerlerimiz
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-4xl">
              Her yolculukta bizi biz yapan şeyler
            </h2>
            <p className="mt-3 text-sm text-brand-700 dark:text-brand-200 sm:text-base">
              Sadece bir araç kiralamıyoruz; sana güvenle yaşayacağın bir
              deneyim sunuyoruz.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {values.map((v, i) => {
              const tone = VALUE_TONE_MAP[v.tone];
              return (
                <article
                  key={v.title}
                  className={`relative overflow-hidden rounded-3xl border border-stone-200 bg-gradient-to-br ${tone.wrap} p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-card dark:border-brand-700/50 dark:shadow-none dark:hover:shadow-card-dark`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br ${tone.glowTr} blur-3xl`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-gradient-to-br ${tone.glowBl} blur-3xl opacity-80`}
                  />

                  {/* Numara filigranı */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-4 font-display text-5xl font-black leading-none text-brand-900/5 dark:text-white/10"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <div className="relative">
                    <div
                      className={`grid h-12 w-12 place-items-center rounded-2xl shadow-sm ${tone.icon}`}
                    >
                      {v.icon}
                    </div>
                    <h3
                      className={`mt-5 bg-gradient-to-r ${tone.label} bg-clip-text font-display text-xl font-bold tracking-tight text-transparent`}
                    >
                      {v.title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-brand-800/90 dark:text-brand-100/85">
                      {v.desc}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =============== LOKASYON / HARİTA =============== */}
      <section className="relative isolate overflow-hidden bg-stone-50 py-16 dark:bg-brand-950 sm:py-20">
        {/* Arka plan glow'ları */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute -left-24 top-16 h-[380px] w-[380px] rounded-full bg-gradient-to-br from-sky-200/55 via-sky-100/20 to-transparent blur-3xl dark:from-sky-500/15 dark:via-sky-500/5" />
          <div className="absolute -right-24 bottom-10 h-[380px] w-[380px] rounded-full bg-gradient-to-br from-brand-200/55 via-brand-100/25 to-transparent blur-3xl dark:from-brand-500/15 dark:via-brand-500/5" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brand-500 dark:text-brand-300">
              Bize Uğra
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-4xl">
              Ofisimiz Başakşehir&apos;de
            </h2>
            <p className="mt-3 text-sm text-brand-700 dark:text-brand-200 sm:text-base">
              Kahveni al, gel bir karavan gezelim. Rezervasyon öncesi dilediğin
              zaman uğrayabilirsin.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-stretch">
            {/* Adres / iletişim kartı */}
            <div className="relative flex flex-col gap-5 overflow-hidden rounded-3xl border border-stone-200 bg-white p-6 shadow-card dark:border-brand-700/50 dark:bg-brand-900/80 dark:shadow-card-dark sm:p-7">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-sand-300/75 via-sand-200/30 to-transparent blur-3xl dark:from-sand-500/25 dark:via-sand-500/5"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-16 -bottom-16 h-48 w-48 rounded-full bg-gradient-to-br from-brand-300/70 via-brand-200/30 to-transparent blur-3xl dark:from-brand-500/25 dark:via-brand-500/5"
              />

              <div className="relative flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 dark:bg-brand-700/40 dark:text-brand-100 dark:ring-brand-700/60"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <path d="M12 22s-7-6.2-7-12a7 7 0 1 1 14 0c0 5.8-7 12-7 12Z" />
                    <circle cx="12" cy="10" r="2.6" />
                  </svg>
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
                    Adres
                  </p>
                  <p className="mt-1 font-semibold leading-snug text-brand-900 dark:text-white">
                    Evliya Çelebi Mahallesi, Mavera 1 Sitesi
                  </p>
                  <p className="mt-0.5 text-sm text-brand-700 dark:text-brand-200">
                    Başakşehir · İstanbul
                  </p>
                </div>
              </div>

              <div className="relative flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-sand-50 text-sand-700 ring-1 ring-sand-100 dark:bg-sand-700/30 dark:text-sand-100 dark:ring-sand-700/50"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
                    Ziyaret Saatleri
                  </p>
                  <p className="mt-1 font-semibold leading-snug text-brand-900 dark:text-white">
                    Hafta içi 09:00 – 18:00
                  </p>
                  <p className="mt-0.5 text-sm text-brand-700 dark:text-brand-200">
                    Hafta sonu randevu ile
                  </p>
                </div>
              </div>

              <div className="relative flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-100 dark:bg-sky-700/30 dark:text-sky-100 dark:ring-sky-700/50"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Z" />
                    <path d="M12 3c2.5 3 2.5 15 0 18" />
                    <path d="M12 3c-2.5 3-2.5 15 0 18" />
                    <path d="M3 12h18" />
                  </svg>
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
                    Hizmet Alanı
                  </p>
                  <p className="mt-1 font-semibold leading-snug text-brand-900 dark:text-white">
                    Yalnızca İstanbul
                  </p>
                  <p className="mt-0.5 text-sm text-brand-700 dark:text-brand-200">
                    Şehir dışı teslimat yok
                  </p>
                </div>
              </div>

              <a
                href="https://www.google.com/maps/dir/?api=1&destination=Evliya+%C3%87elebi+Mahallesi+Mavera+1+Sitesi+Ba%C5%9Fak%C5%9Fehir+%C4%B0stanbul"
                target="_blank"
                rel="noopener noreferrer"
                className="relative mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-brand-600 to-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_-12px_rgba(45,82,65,0.55)] transition hover:from-brand-700 hover:to-brand-800 dark:from-brand-500 dark:to-brand-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M9 20l-5-2.5V5l5 2.5" />
                  <path d="M15 4l5 2.5v12.5L15 16.5" />
                  <path d="M9 7.5v12.5" />
                  <path d="M15 4v12.5" />
                </svg>
                Yol tarifi al
              </a>
            </div>

            {/* Harita */}
            <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-card dark:border-brand-700/50 dark:bg-brand-900 dark:shadow-card-dark">
              <iframe
                title="Campago ofis konumu - Evliya Çelebi Mahallesi, Mavera 1 Sitesi, Başakşehir"
                src="https://maps.google.com/maps?q=Evliya+%C3%87elebi+Mahallesi+Mavera+1+Sitesi+Ba%C5%9Fak%C5%9Fehir+%C4%B0stanbul&hl=tr&z=16&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="460"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block w-full border-0 dark:[filter:invert(0.88)_hue-rotate(180deg)_saturate(0.85)]"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
