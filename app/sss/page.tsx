import type { Metadata } from "next";
import Link from "next/link";
import { faqs } from "@/lib/data";

export const metadata: Metadata = {
  title: "Sıkça Sorulan Sorular",
  description: "Karavan kiralama hakkında en çok sorulan sorular ve cevapları."
};

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || "905555555555";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Merhaba Campago, SSS'de cevabını bulamadığım bir sorum var."
)}`;

export default function SssPage() {
  return (
    <>
      {/* =============== HERO BANNER =============== */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 text-white dark:from-brand-950 dark:via-brand-900 dark:to-black">
        {/* Dekoratif glow'lar */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/4 h-[420px] w-[420px] rounded-full bg-sand-400/25 blur-3xl" />
          <div className="absolute top-1/3 right-0 h-[360px] w-[360px] rounded-full bg-sky-500/20 blur-3xl" />
          <div className="absolute -bottom-20 left-0 h-[380px] w-[380px] rounded-full bg-brand-400/25 blur-3xl" />
        </div>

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

        <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-5 px-4 py-20 sm:px-6 sm:py-28 md:py-32">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white backdrop-blur-md">
            <span className="relative inline-flex h-2 w-2">
              <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-sand-300/80" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sand-300" />
            </span>
            Bilgi Merkezi
          </span>

          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tightest sm:text-6xl md:text-7xl">
            Merak ettiğin her şey
          </h1>

          <p className="max-w-2xl text-base text-brand-50/85 sm:text-lg sm:leading-relaxed">
            Yola çıkmadan önce aklına takılan soruları tek tek yanıtladık.
            Cevabını bulamadığın bir şey kaldıysa bir mesaj uzağındayız.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-50"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="h-4 w-4 text-emerald-600"
              >
                <path d="M20 3.5A11.5 11.5 0 0 0 3 18.2L2 22l3.9-1A11.5 11.5 0 1 0 20 3.5zm-8.5 18a9.5 9.5 0 0 1-4.8-1.3l-.3-.2-2.3.6.6-2.2-.2-.4A9.5 9.5 0 1 1 11.5 21.5zm5.3-7.1c-.3-.1-1.7-.8-1.9-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.8 7.8 0 0 1-3.8-3.3c-.3-.5.3-.5.8-1.6a.5.5 0 0 0 0-.5c0-.1-.6-1.4-.8-1.9s-.4-.4-.5-.4H8.3a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.6 4 5.2 5.2 0 0 0 2.3.5 3.9 3.9 0 0 0 2.6-1.1 3.2 3.2 0 0 0 .7-2c0-.1-.1-.2-.3-.3z" />
              </svg>
              Whatsapp&apos;tan yaz
            </a>
            <Link
              href="/karavanlar/sg4"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              Rezerve Et
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Banner alt geçiş */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-stone-50 dark:to-brand-950"
        />
      </section>

      {/* =============== SSS LİSTESİ =============== */}
      <section className="relative isolate overflow-hidden py-14 sm:py-20">
        {/* Arka plan parıltıları */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -left-24 top-10 h-[380px] w-[380px] rounded-full bg-gradient-to-br from-sand-300/60 via-sand-200/25 to-transparent blur-3xl dark:from-sand-500/20 dark:via-sand-500/5" />
          <div className="absolute right-[-8%] top-1/2 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-brand-300/55 via-brand-200/25 to-transparent blur-3xl dark:from-brand-500/20 dark:via-brand-500/5" />
          <div className="absolute left-1/3 bottom-0 h-[320px] w-[320px] rounded-full bg-gradient-to-br from-sky-200/55 via-sky-100/20 to-transparent blur-3xl dark:from-sky-500/15 dark:via-sky-500/5" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brand-500 dark:text-brand-300">
              Hızlı cevaplar
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-4xl">
              Her detay bir tık uzakta
            </h2>
            <p className="mt-3 text-sm text-brand-700 dark:text-brand-200 sm:text-base">
              Kiralama süresinden sigorta kapsamına kadar her konuyu önceden
              netleştirdik; sana yalnızca yola çıkmak kalıyor.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((f, i) => (
              <details
                key={f.q}
                className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-white/80 p-5 shadow-sm backdrop-blur-sm transition open:shadow-card dark:border-brand-700/50 dark:bg-brand-900/70 dark:open:shadow-card-dark"
                open={i === 0}
              >
                {/* hafif köşe parıltısı, açıkken daha belirgin */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-sand-300/70 via-sand-200/25 to-transparent opacity-0 blur-2xl transition duration-500 group-open:opacity-100 dark:from-sand-500/20 dark:via-sand-500/5"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-16 -bottom-16 h-40 w-40 rounded-full bg-gradient-to-br from-brand-300/55 via-brand-200/25 to-transparent opacity-0 blur-2xl transition duration-500 group-open:opacity-100 dark:from-brand-500/20 dark:via-brand-500/5"
                />

                <summary className="relative flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-900 dark:text-brand-50">
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-xs font-bold text-white shadow-sm dark:from-brand-500 dark:to-brand-700">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="pt-1 text-[15px] sm:text-base">
                      {f.q}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 flex-none place-items-center rounded-full border border-stone-200 bg-white text-brand-700 transition group-open:rotate-45 group-open:border-brand-500 group-open:bg-brand-50 dark:border-brand-700/60 dark:bg-brand-800 dark:text-brand-100 dark:group-open:border-brand-400/60 dark:group-open:bg-brand-700/60"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M12 5v14" />
                      <path d="M5 12h14" />
                    </svg>
                  </span>
                </summary>
                <div className="relative mt-4 pl-11 pr-2 text-[14.5px] leading-relaxed text-brand-800/90 dark:text-brand-100/90">
                  {f.a}
                </div>
              </details>
            ))}
          </div>

          {/* =============== İLETİŞİM CTA =============== */}
          <div className="relative mt-12 overflow-hidden rounded-3xl border border-stone-200 bg-white/80 p-8 shadow-card backdrop-blur-sm dark:border-brand-700/50 dark:bg-brand-900/70 dark:shadow-card-dark sm:p-10">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-[22rem] w-[22rem] rounded-full bg-gradient-to-br from-sand-300/85 via-sand-200/40 to-transparent blur-3xl dark:from-sand-500/30 dark:via-sand-500/10"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -bottom-24 h-[22rem] w-[22rem] rounded-full bg-gradient-to-br from-brand-300/85 via-brand-200/40 to-transparent blur-3xl dark:from-brand-500/30 dark:via-brand-500/10"
            />

            <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brand-500 dark:text-brand-300">
                  Hâlâ sorun var mı?
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-3xl">
                  Cevabını burada bulamadıysan, bir mesaj bile yeterli.
                </h3>
                <p className="mt-2 text-sm text-brand-700 dark:text-brand-200">
                  Ekibimiz WhatsApp üzerinden hızlıca geri dönüyor.
                </p>
              </div>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(16,185,129,0.55)] transition hover:-translate-y-0.5 hover:from-emerald-600 hover:to-emerald-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <path d="M20 3.5A11.5 11.5 0 0 0 3 18.2L2 22l3.9-1A11.5 11.5 0 1 0 20 3.5zm-8.5 18a9.5 9.5 0 0 1-4.8-1.3l-.3-.2-2.3.6.6-2.2-.2-.4A9.5 9.5 0 1 1 11.5 21.5zm5.3-7.1c-.3-.1-1.7-.8-1.9-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.8 7.8 0 0 1-3.8-3.3c-.3-.5.3-.5.8-1.6a.5.5 0 0 0 0-.5c0-.1-.6-1.4-.8-1.9s-.4-.4-.5-.4H8.3a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.6 4 5.2 5.2 0 0 0 2.3.5 3.9 3.9 0 0 0 2.6-1.1 3.2 3.2 0 0 0 .7-2c0-.1-.1-.2-.3-.3z" />
                </svg>
                WhatsApp&apos;tan yaz
              </a>
            </div>
          </div>

          {/* Küçük dipnot */}
          <p className="mt-6 text-center text-[12px] text-brand-500 dark:text-brand-300">
            Campago yalnızca <strong className="text-brand-700 dark:text-brand-100">İstanbul</strong> içinden hizmet
            vermektedir. Şehir dışı teslimat yapılmamaktadır.
          </p>
        </div>
      </section>
    </>
  );
}
