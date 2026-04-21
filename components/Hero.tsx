import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Arka plan görsel */}
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=2000&q=80')"
        }}
      />

      {/* Karartma gradient + dot pattern */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-900/75 via-brand-900/55 to-brand-950/85"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[0.08]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
          backgroundSize: "22px 22px"
        }}
      />

      {/* Dekoratif glow'lar — alev alev */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 left-1/4 h-[460px] w-[460px] rounded-full bg-sand-400/30 blur-3xl" />
        <div className="absolute top-1/3 right-0 h-[420px] w-[420px] rounded-full bg-rose-500/20 blur-3xl" />
        <div className="absolute -bottom-20 left-0 h-[420px] w-[420px] rounded-full bg-brand-400/30 blur-3xl" />
      </div>

      <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-4 py-24 text-white sm:px-6 sm:py-32 md:py-40">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white backdrop-blur-md">
          <span className="relative inline-flex h-2 w-2">
            <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-sand-300/80" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-sand-300" />
          </span>
          2026 sezonu açık
        </span>

        <h1 className="max-w-4xl font-display text-4xl font-extrabold leading-[1.02] tracking-tightest sm:text-6xl md:text-7xl">
          Tekerlekler üzerinde{" "}
          <span className="bg-gradient-to-r from-sand-200 via-sand-300 to-amber-200 bg-clip-text text-transparent">
            özgürlük
          </span>{" "}
          başlasın.
        </h1>

        <p className="max-w-2xl text-base text-brand-50/85 sm:text-lg sm:leading-relaxed">
          Türkiye&apos;nin en sevilen rotalarında, tam donanımlı SG4
          karavanımızla unutulmaz bir tatil. Rezervasyonunu saniyeler içinde
          tamamla, sen sadece yola çık.
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <Link
            href="/karavanlar/sg4"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-sand-400 to-sand-500 px-6 py-3 text-sm font-semibold text-brand-900 shadow-[0_12px_30px_-10px_rgba(212,183,115,0.6)] transition hover:-translate-y-0.5 hover:from-sand-300 hover:to-sand-400"
          >
            Rezerve Et
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/galeri"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            Galeriyi Gör
          </Link>
        </div>
      </div>

      {/* Alt yumuşak geçiş */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-stone-50 dark:to-brand-950"
      />
    </section>
  );
}
