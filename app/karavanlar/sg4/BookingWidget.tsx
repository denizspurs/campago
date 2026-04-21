"use client";

import { useMemo, useState } from "react";
import type { PricingMap, SpecialPriceRange } from "@/lib/types";

type Props = {
  caravanName: string;
  /** Ay-özel fiyat yoksa kullanılır */
  dailyPrice: number;
  /** "YYYY-MM" -> günlük fiyat override */
  pricingMap?: PricingMap;
  /** Bayram/yılbaşı gibi özel tarih aralıkları */
  specialPrices?: SpecialPriceRange[];
  /** Fleet-wide olarak dolu sayılan ISO (YYYY-MM-DD) günler */
  bookedDates: string[];
  whatsappNumber: string;
};

/** Renk adı → Tailwind class setleri (takvim gününe uygulanır) */
type SpecialTone = {
  /** Normal gün (seçilmemiş, boş) */
  idle: string;
  /** Swatch rengi legend için */
  swatch: string;
  /** Chip rengi breakdown için */
  chip: string;
  /** Etiket rengi */
  dotBg: string;
};

const TONE_MAP: Record<string, SpecialTone> = {
  amber: {
    idle:
      "bg-amber-100 text-amber-900 ring-1 ring-amber-300/70 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-100 dark:ring-amber-400/40 dark:hover:bg-amber-500/30",
    swatch:
      "bg-amber-100 ring-1 ring-amber-300/70 dark:bg-amber-500/20 dark:ring-amber-400/40",
    chip:
      "bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-100 dark:ring-amber-400/40",
    dotBg: "bg-amber-500"
  },
  rose: {
    idle:
      "bg-rose-100 text-rose-900 ring-1 ring-rose-300/70 hover:bg-rose-200 dark:bg-rose-500/20 dark:text-rose-100 dark:ring-rose-400/40 dark:hover:bg-rose-500/30",
    swatch:
      "bg-rose-100 ring-1 ring-rose-300/70 dark:bg-rose-500/20 dark:ring-rose-400/40",
    chip:
      "bg-rose-50 text-rose-800 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-100 dark:ring-rose-400/40",
    dotBg: "bg-rose-500"
  },
  violet: {
    idle:
      "bg-violet-100 text-violet-900 ring-1 ring-violet-300/70 hover:bg-violet-200 dark:bg-violet-500/20 dark:text-violet-100 dark:ring-violet-400/40 dark:hover:bg-violet-500/30",
    swatch:
      "bg-violet-100 ring-1 ring-violet-300/70 dark:bg-violet-500/20 dark:ring-violet-400/40",
    chip:
      "bg-violet-50 text-violet-800 ring-1 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-100 dark:ring-violet-400/40",
    dotBg: "bg-violet-500"
  },
  sky: {
    idle:
      "bg-sky-100 text-sky-900 ring-1 ring-sky-300/70 hover:bg-sky-200 dark:bg-sky-500/20 dark:text-sky-100 dark:ring-sky-400/40 dark:hover:bg-sky-500/30",
    swatch:
      "bg-sky-100 ring-1 ring-sky-300/70 dark:bg-sky-500/20 dark:ring-sky-400/40",
    chip:
      "bg-sky-50 text-sky-800 ring-1 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-100 dark:ring-sky-400/40",
    dotBg: "bg-sky-500"
  },
  emerald: {
    idle:
      "bg-emerald-100 text-emerald-900 ring-1 ring-emerald-300/70 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-100 dark:ring-emerald-400/40 dark:hover:bg-emerald-500/30",
    swatch:
      "bg-emerald-100 ring-1 ring-emerald-300/70 dark:bg-emerald-500/20 dark:ring-emerald-400/40",
    chip:
      "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-100 dark:ring-emerald-400/40",
    dotBg: "bg-emerald-500"
  },
  sand: {
    idle:
      "bg-sand-100 text-sand-900 ring-1 ring-sand-300/70 hover:bg-sand-200 dark:bg-sand-500/20 dark:text-sand-100 dark:ring-sand-400/40 dark:hover:bg-sand-500/30",
    swatch:
      "bg-sand-100 ring-1 ring-sand-300/70 dark:bg-sand-500/20 dark:ring-sand-400/40",
    chip:
      "bg-sand-50 text-sand-800 ring-1 ring-sand-200 dark:bg-sand-500/15 dark:text-sand-100 dark:ring-sand-400/40",
    dotBg: "bg-sand-500"
  }
};

function toneFor(color: string | null | undefined): SpecialTone {
  return TONE_MAP[color ?? "amber"] ?? TONE_MAP.amber;
}

const TR_MONTHS = [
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
const TR_WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function toISO(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

function fromISO(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function daysBetween(a: string, b: string) {
  return Math.round(
    (fromISO(b).getTime() - fromISO(a).getTime()) / 86400000
  );
}

function expandRange(start: string, end: string): Set<string> {
  const out = new Set<string>();
  let cur = fromISO(start);
  const last = fromISO(end);
  while (cur.getTime() <= last.getTime()) {
    out.add(toISO(cur));
    cur = addDays(cur, 1);
  }
  return out;
}

const LONG_DATE = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "long",
  year: "numeric"
});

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

/** Belirli bir güne denk gelen özel aralığı bul — varsa en son eklenen kazanır */
function findSpecial(
  iso: string,
  specials: SpecialPriceRange[] | undefined
): SpecialPriceRange | null {
  if (!specials || specials.length === 0) return null;
  // En sonda olan en yüksek önceliklidir (queries.ts'de created_at ASC dönüyor,
  // aynı güne denk gelirse son eklenen kazansın diye sondan başlıyoruz)
  for (let i = specials.length - 1; i >= 0; i--) {
    const s = specials[i];
    if (iso >= s.start && iso <= s.end) return s;
  }
  return null;
}

/**
 * Gecenin fiyatını belirler.
 * Öncelik: özel tarih (bayram vb.) > aylık fiyat > varsayılan.
 */
function priceForNight(
  nightStartISO: string,
  map: PricingMap | undefined,
  specials: SpecialPriceRange[] | undefined,
  fallback: number
): number {
  const sp = findSpecial(nightStartISO, specials);
  if (sp && sp.price > 0) return sp.price;
  if (map) {
    const ym = nightStartISO.slice(0, 7);
    const v = map[ym];
    if (typeof v === "number" && v > 0) return v;
  }
  return fallback;
}

type BreakdownGroup = {
  /** Özel ise `special-${id-ish}`, değilse `YYYY-MM` */
  key: string;
  label: string; // "Mayıs 2026" veya "Ramazan Bayramı"
  nights: number;
  price: number;
  /** Özel aralıksa rozet gösterimi için */
  isSpecial?: boolean;
};

/** Aralıktaki geceleri ay + özel tarih bazlı gruplayıp kırılım döner */
function buildBreakdown(
  startISO: string,
  endISO: string,
  map: PricingMap | undefined,
  specials: SpecialPriceRange[] | undefined,
  fallback: number
) {
  const groups: BreakdownGroup[] = [];
  let cur = fromISO(startISO);
  const last = fromISO(endISO);

  while (cur.getTime() < last.getTime()) {
    const iso = toISO(cur);
    const ym = iso.slice(0, 7);
    const sp = findSpecial(iso, specials);

    const price = sp && sp.price > 0 ? sp.price : priceForNight(iso, map, specials, fallback);

    const key = sp ? `special-${sp.start}-${sp.end}` : ym;
    const label = sp
      ? sp.label?.trim() || "Özel Tarihler"
      : `${MONTHS_TR[cur.getMonth()]} ${cur.getFullYear()}`;

    const existing = groups[groups.length - 1];
    if (existing && existing.key === key && existing.price === price) {
      existing.nights += 1;
    } else {
      groups.push({ key, label, nights: 1, price, isSpecial: !!sp });
    }
    cur = addDays(cur, 1);
  }

  const total = groups.reduce((s, g) => s + g.nights * g.price, 0);
  const nights = groups.reduce((s, g) => s + g.nights, 0);
  return { groups, total, nights };
}

export default function BookingWidget({
  caravanName,
  dailyPrice,
  pricingMap,
  specialPrices,
  bookedDates,
  whatsappNumber
}: Props) {
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  const [cursor, setCursor] = useState<Date>(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), 1);
  });
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const bookedDays = useMemo(
    () => new Set<string>(bookedDates),
    [bookedDates]
  );

  const gridDays = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const firstWeekday = (first.getDay() + 6) % 7; // Pzt=0
    const gridStart = addDays(first, -firstWeekday);
    return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  }, [cursor]);

  const selectedSet = useMemo(() => {
    if (!start) return new Set<string>();
    if (!end) return new Set<string>([start]);
    return expandRange(start, end);
  }, [start, end]);

  function isPast(iso: string) {
    return fromISO(iso).getTime() < today.getTime();
  }

  function handleClick(iso: string) {
    setError(null);
    if (isPast(iso) || bookedDays.has(iso)) return;

    if (!start || (start && end)) {
      setStart(iso);
      setEnd(null);
      return;
    }
    if (iso < start) {
      setStart(iso);
      setEnd(null);
      return;
    }
    const candidate = expandRange(start, iso);
    for (const d of candidate) {
      if (bookedDays.has(d)) {
        setError(
          "Seçtiğin aralıkta dolu günler var. Farklı bir aralık seç."
        );
        return;
      }
    }
    setEnd(iso);
  }

  function reset() {
    setStart(null);
    setEnd(null);
    setError(null);
  }

  const breakdown = useMemo(() => {
    if (!start || !end) return null;
    return buildBreakdown(start, end, pricingMap, specialPrices, dailyPrice);
  }, [start, end, pricingMap, specialPrices, dailyPrice]);

  /** Takvimde günün özel aralığa denk gelip gelmediğini hızlı kontrol için map */
  const specialLookup = useMemo(() => {
    const entries: Array<[string, SpecialPriceRange]> = [];
    if (specialPrices) {
      for (const s of specialPrices) {
        let cur = fromISO(s.start);
        const last = fromISO(s.end);
        while (cur.getTime() <= last.getTime()) {
          entries.push([toISO(cur), s]);
          cur = addDays(cur, 1);
        }
      }
    }
    return new Map(entries);
  }, [specialPrices]);

  /** Legend için kullanılacak aktif özel renkler (tekrar etmeyen) */
  const legendSpecials = useMemo(() => {
    if (!specialPrices || specialPrices.length === 0) return [];
    const seen = new Set<string>();
    const out: SpecialPriceRange[] = [];
    for (const s of specialPrices) {
      const key = s.color ?? "amber";
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(s);
    }
    return out;
  }, [specialPrices]);

  const nights = breakdown?.nights ?? 0;
  const total = breakdown?.total ?? 0;
  const priceFmt = total.toLocaleString("tr-TR");

  // Başlıkta gösterilecek "bugünkü" fiyat — önce özel, sonra aylık, sonra default
  const todayISO = toISO(today);
  const headlinePrice = priceForNight(
    todayISO,
    pricingMap,
    specialPrices,
    dailyPrice
  );
  const dailyFmt = headlinePrice.toLocaleString("tr-TR");
  const hasSeasonalPricing =
    (!!pricingMap && Object.keys(pricingMap).length > 0) ||
    (!!specialPrices && specialPrices.length > 0);
  const todaySpecial = findSpecial(todayISO, specialPrices);

  const canSubmit = Boolean(start && end);

  const breakdownText =
    breakdown && breakdown.groups.length > 1
      ? breakdown.groups
          .map(
            (g) =>
              `${g.label}: ${g.nights} gece × ₺${g.price.toLocaleString("tr-TR")}`
          )
          .join(" · ")
      : breakdown && breakdown.groups[0]
        ? `${breakdown.groups[0].nights} gece × ₺${breakdown.groups[0].price.toLocaleString(
            "tr-TR"
          )}`
        : "";

  const message = canSubmit
    ? `Merhaba, *${caravanName}* için ${LONG_DATE.format(
        fromISO(start!)
      )} – ${LONG_DATE.format(
        fromISO(end!)
      )} tarihleri arasında rezervasyon yapmak istiyorum. (${breakdownText} = ₺${priceFmt})`
    : `Merhaba, *${caravanName}* hakkında bilgi almak istiyorum.`;

  const waHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;

  const monthLabel = `${TR_MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;

  return (
    <div className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white/90 shadow-card backdrop-blur-sm dark:border-brand-700/50 dark:bg-brand-900/70 dark:shadow-card-dark">
      <div className="flex items-start justify-between gap-3 border-b border-stone-100 bg-gradient-to-br from-stone-50 to-white px-6 pb-5 pt-6 dark:border-brand-700/50 dark:from-brand-900/80 dark:to-brand-900/40">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
            {todaySpecial
              ? todaySpecial.label?.trim() || "Özel Tarih Fiyatı"
              : hasSeasonalPricing
                ? `${MONTHS_TR[today.getMonth()]} Fiyatı`
                : "Günlük Fiyat"}
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold tracking-tight text-brand-900 dark:text-white">
              ₺{dailyFmt}
            </span>
            <span className="text-sm text-brand-500 dark:text-brand-300">
              / gece
            </span>
          </div>
          {hasSeasonalPricing && (
            <p className="mt-1 text-[10px] text-brand-500 dark:text-brand-300">
              Fiyat aya / özel tarihe göre değişebilir
            </p>
          )}
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          <span className="relative inline-flex h-2 w-2">
            <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-emerald-500/70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Müsaitlik canlı
        </span>
      </div>

      <div className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-brand-900 dark:text-white">
            Tarih Aralığını Seç
          </h3>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Önceki ay"
              onClick={() =>
                setCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
              }
              className="grid h-8 w-8 place-items-center rounded-full border border-stone-200 bg-white text-brand-700 transition hover:border-brand-300 hover:text-brand-900 dark:border-brand-700 dark:bg-brand-800/60 dark:text-brand-100 dark:hover:bg-brand-800"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
              >
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            <div className="min-w-[128px] text-center text-sm font-semibold text-brand-900 dark:text-white">
              {monthLabel}
            </div>
            <button
              type="button"
              aria-label="Sonraki ay"
              onClick={() =>
                setCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
              }
              className="grid h-8 w-8 place-items-center rounded-full border border-stone-200 bg-white text-brand-700 transition hover:border-brand-300 hover:text-brand-900 dark:border-brand-700 dark:bg-brand-800/60 dark:text-brand-100 dark:hover:bg-brand-800"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-500 dark:text-brand-300">
          {TR_WEEKDAYS.map((w) => (
            <div key={w} className="py-1.5">
              {w}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {gridDays.map((d, i) => {
            const iso = toISO(d);
            const inMonth = d.getMonth() === cursor.getMonth();
            const past = isPast(iso);
            const booked = bookedDays.has(iso);
            const selected = selectedSet.has(iso);
            const isRangeStart = selected && iso === start;
            const isRangeEnd = selected && iso === end;
            const isToday = iso === toISO(today);
            const special = specialLookup.get(iso);
            const disabled = past || booked;

            let cls =
              "relative h-9 rounded-lg text-[13px] font-medium transition flex items-center justify-center ";

            if (!inMonth) cls += " text-stone-300 dark:text-brand-700 ";
            else cls += " text-brand-900 dark:text-white ";

            if (booked) {
              cls +=
                " !text-rose-400 bg-rose-50 cursor-not-allowed line-through decoration-rose-300 decoration-1 dark:!text-rose-300/70 dark:bg-rose-500/10 dark:decoration-rose-500/40 ";
            } else if (past) {
              cls += " text-stone-300 dark:text-brand-700 cursor-not-allowed ";
            } else if (selected) {
              cls +=
                " bg-brand-500 text-white shadow-[0_6px_18px_-6px_rgba(74,128,101,0.55)] dark:bg-brand-500 dark:text-white ";
              if (isRangeStart || isRangeEnd) {
                cls +=
                  " font-semibold ring-2 ring-brand-300/70 ring-offset-1 ring-offset-white dark:ring-brand-400/50 dark:ring-offset-brand-900 ";
              }
            } else if (special && inMonth) {
              // Özel tarih (bayram vb.) — tonuna göre renkle
              cls += " " + toneFor(special.color).idle + " cursor-pointer ";
            } else {
              cls +=
                " bg-white hover:bg-brand-50 cursor-pointer dark:bg-brand-800/40 dark:hover:bg-brand-700/60 ";
            }

            if (isToday && !selected && !booked && !past) {
              cls += " ring-1 ring-sand-400/80 ";
            }

            return (
              <button
                key={i}
                type="button"
                disabled={disabled}
                onClick={() => handleClick(iso)}
                className={cls}
                aria-label={
                  special
                    ? `${iso} — ${special.label ?? "Özel tarih"} · ₺${special.price.toLocaleString(
                        "tr-TR"
                      )}`
                    : iso
                }
                aria-pressed={selected}
                title={
                  special
                    ? `${special.label ?? "Özel tarih"} · ₺${special.price.toLocaleString(
                        "tr-TR"
                      )}`
                    : undefined
                }
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-brand-600 dark:text-brand-200">
          <Legend
            swatch="bg-white ring-1 ring-stone-200 dark:bg-brand-800/40 dark:ring-brand-700"
            label="Boş"
          />
          <Legend swatch="bg-brand-500 dark:bg-brand-500" label="Seçili" />
          <Legend
            swatch="bg-rose-50 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30"
            label="Dolu"
          />
          {legendSpecials.map((s, idx) => (
            <Legend
              key={`${s.color ?? "amber"}-${idx}`}
              swatch={toneFor(s.color).swatch}
              label={s.label?.trim() || "Özel tarih"}
            />
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-stone-200/70 bg-gradient-to-br from-stone-50 to-white p-5 dark:border-brand-700/50 dark:from-brand-900/60 dark:to-brand-900/20">
          {canSubmit ? (
            <>
              <div className="flex items-center justify-between">
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-500 dark:text-brand-300">
                  Tatil Aralığın
                </div>
                <button
                  type="button"
                  onClick={reset}
                  className="text-[11px] font-medium text-brand-600 underline decoration-brand-300 underline-offset-2 transition hover:text-brand-900 hover:decoration-brand-500 dark:text-brand-200 dark:decoration-brand-500 dark:hover:text-white"
                >
                  Sıfırla
                </button>
              </div>
              <div className="mt-1.5 text-sm font-semibold text-brand-900 dark:text-white">
                {LONG_DATE.format(fromISO(start!))}
                <span className="px-1.5 text-brand-400">→</span>
                {LONG_DATE.format(fromISO(end!))}
              </div>

              <div className="mt-4 space-y-1.5 text-sm">
                {breakdown?.groups.map((g) => {
                  // Özel aralıksa o aralığın rengini bul
                  const specialMatch = g.isSpecial
                    ? specialPrices?.find(
                        (s) => (s.label?.trim() || "Özel Tarihler") === g.label
                      )
                    : null;
                  const chipTone = specialMatch
                    ? toneFor(specialMatch.color).chip
                    : "";

                  return (
                    <div
                      key={g.key}
                      className="flex justify-between text-brand-700 dark:text-brand-200"
                    >
                      <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                        {breakdown.groups.length > 1 &&
                          (g.isSpecial ? (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${chipTone}`}
                            >
                              {g.label}
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-400">
                              {g.label}
                            </span>
                          ))}
                        <span>
                          ₺{g.price.toLocaleString("tr-TR")} × {g.nights} gece
                        </span>
                      </span>
                      <span className="tabular-nums">
                        ₺{(g.price * g.nights).toLocaleString("tr-TR")}
                      </span>
                    </div>
                  );
                })}
                <div className="mt-2 flex items-baseline justify-between border-t border-stone-200 pt-3 dark:border-brand-700/60">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
                    Toplam · {nights} gece
                  </span>
                  <span className="font-display text-xl font-bold tracking-tight text-brand-900 dark:text-white">
                    ₺{priceFmt}
                  </span>
                </div>
              </div>
            </>
          ) : start ? (
            <p className="text-sm text-brand-700 dark:text-brand-200">
              <strong className="text-brand-900 dark:text-white">
                {LONG_DATE.format(fromISO(start))}
              </strong>{" "}
              seçildi.{" "}
              <span className="text-brand-500 dark:text-brand-300">
                Bitiş tarihini seç.
              </span>
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-brand-700 dark:text-brand-200">
              Müsait iki tarihe tıklayarak aralığı oluştur.
              <span className="block text-brand-500 dark:text-brand-300">
                Dolu günler seçilemez.
              </span>
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200"
            >
              {error}
            </p>
          )}
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-br from-brand-600 to-brand-700 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(45,82,65,0.6)] transition hover:from-brand-700 hover:to-brand-800 hover:shadow-[0_14px_34px_-10px_rgba(45,82,65,0.7)] dark:from-brand-500 dark:to-brand-700"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
          {canSubmit
            ? `WhatsApp'tan Rezervasyon · ₺${priceFmt}`
            : "WhatsApp ile Bilgi Al"}
        </a>

        <p className="mt-2.5 text-center text-[11px] text-brand-500 dark:text-brand-300">
          Rezervasyon onayı WhatsApp üzerinden tamamlanır.
        </p>
      </div>
    </div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-3.5 w-3.5 rounded-md ${swatch}`} />
      {label}
    </span>
  );
}
