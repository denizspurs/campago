"use client";

import { useState, useTransition } from "react";
import type { SpecialPrice } from "@/lib/types";
import {
  createSpecialPrice,
  deleteSpecialPrice,
  type SpecialPriceInput
} from "./actions";

type Props = {
  initialRows: SpecialPrice[];
  defaultPrice: number;
};

const COLOR_CHOICES: {
  id: string;
  label: string;
  dot: string;
  ring: string;
}[] = [
  { id: "amber", label: "Amber", dot: "bg-amber-500", ring: "ring-amber-500" },
  { id: "rose", label: "Pembe", dot: "bg-rose-500", ring: "ring-rose-500" },
  {
    id: "violet",
    label: "Mor",
    dot: "bg-violet-500",
    ring: "ring-violet-500"
  },
  { id: "sky", label: "Mavi", dot: "bg-sky-500", ring: "ring-sky-500" },
  {
    id: "emerald",
    label: "Yeşil",
    dot: "bg-emerald-500",
    ring: "ring-emerald-500"
  },
  { id: "sand", label: "Kum", dot: "bg-sand-500", ring: "ring-sand-500" }
];

const LONG_DATE = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "long",
  year: "numeric"
});

function formatRange(start: string, end: string) {
  if (start === end) return LONG_DATE.format(new Date(start + "T00:00:00"));
  return `${LONG_DATE.format(new Date(start + "T00:00:00"))} → ${LONG_DATE.format(
    new Date(end + "T00:00:00")
  )}`;
}

export default function SpecialPricesCard({ initialRows, defaultPrice }: Props) {
  const [rows, setRows] = useState<SpecialPrice[]>(initialRows);
  const [label, setLabel] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [price, setPrice] = useState("");
  const [color, setColor] = useState("amber");
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<
    { kind: "ok" | "err"; text: string } | null
  >(null);

  function reset() {
    setLabel("");
    setStartDate("");
    setEndDate("");
    setPrice("");
    setColor("amber");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const payload: SpecialPriceInput = {
      label: label.trim() || null,
      start_date: startDate,
      end_date: endDate,
      daily_price: Number(price),
      color
    };

    start(async () => {
      const res = await createSpecialPrice(payload);
      if (res.status === "error") {
        setMessage({ kind: "err", text: res.message });
      } else {
        setMessage({ kind: "ok", text: res.message });
        // Optimistik ekleme — sayfa revalidate olana kadar hemen görünsün.
        setRows((prev) =>
          [
            ...prev,
            {
              id: `tmp-${Date.now()}`,
              label: payload.label ?? null,
              start_date: payload.start_date,
              end_date: payload.end_date,
              daily_price: payload.daily_price,
              color: payload.color ?? "amber"
            }
          ].sort((a, b) => a.start_date.localeCompare(b.start_date))
        );
        reset();
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Bu özel fiyat aralığını silmek istiyor musun?")) return;
    setMessage(null);
    start(async () => {
      const res = await deleteSpecialPrice(id);
      if (res.status === "error") {
        setMessage({ kind: "err", text: res.message });
      } else {
        setRows((prev) => prev.filter((r) => r.id !== id));
        setMessage({ kind: "ok", text: res.message });
      }
    });
  }

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm dark:border-brand-700/40 dark:bg-brand-900">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
            Bayram / Özel Günler
          </p>
          <h2 className="mt-1 text-lg font-semibold text-brand-900 dark:text-white">
            Özel Tarih Fiyatlandırması
          </h2>
          <p className="mt-1 max-w-xl text-xs text-brand-600 dark:text-brand-300">
            Bayram, yılbaşı veya özel dönemler için tarih aralığı belirle. Bu
            aralık aylık fiyattan daha yüksek önceliklidir. Takvimde seçtiğin
            renkle işaretlenir. Varsayılan:{" "}
            <span className="font-semibold">
              ₺{defaultPrice.toLocaleString("tr-TR")}
            </span>
            .
          </p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-5 grid gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-brand-700/40 dark:bg-brand-800/40 sm:grid-cols-2 lg:grid-cols-6"
      >
        <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-300">
            Etiket (opsiyonel)
          </span>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Örn. Ramazan Bayramı"
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-brand-900 outline-none focus:border-brand-500 dark:border-brand-700 dark:bg-brand-900 dark:text-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-300">
            Başlangıç
          </span>
          <input
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-brand-900 outline-none focus:border-brand-500 dark:border-brand-700 dark:bg-brand-900 dark:text-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-300">
            Bitiş
          </span>
          <input
            type="date"
            required
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-brand-900 outline-none focus:border-brand-500 dark:border-brand-700 dark:bg-brand-900 dark:text-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-300">
            Günlük Fiyat ₺
          </span>
          <input
            type="number"
            required
            min={1}
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="7000"
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-brand-900 outline-none focus:border-brand-500 dark:border-brand-700 dark:bg-brand-900 dark:text-white"
          />
        </label>

        <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-300">
            Renk
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {COLOR_CHOICES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColor(c.id)}
                aria-label={c.label}
                aria-pressed={color === c.id}
                title={c.label}
                className={`grid h-7 w-7 place-items-center rounded-full ${c.dot} transition ${
                  color === c.id
                    ? `ring-2 ring-offset-2 ${c.ring} ring-offset-white dark:ring-offset-brand-900`
                    : "opacity-75 hover:opacity-100"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-6">
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Kaydediliyor…" : "Aralığı Ekle"}
          </button>
          {(label || startDate || endDate || price) && (
            <button
              type="button"
              onClick={reset}
              className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 dark:border-brand-700 dark:bg-brand-800 dark:text-brand-200"
            >
              Temizle
            </button>
          )}
        </div>
      </form>

      {message && (
        <div
          role={message.kind === "err" ? "alert" : "status"}
          className={`mt-4 rounded-lg border p-2.5 text-xs ${
            message.kind === "err"
              ? "border-red-200 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200"
              : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Liste */}
      <div className="mt-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
          Tanımlı aralıklar · {rows.length}
        </h3>

        {rows.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-brand-200 bg-stone-50/50 p-6 text-center text-sm text-brand-600 dark:border-brand-700/50 dark:bg-brand-800/30 dark:text-brand-300">
            Henüz özel aralık yok. Bayram günlerini bu alandan ekleyebilirsin.
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 dark:divide-brand-700/50 dark:border-brand-700/50">
            {rows.map((r) => {
              const colorClass =
                COLOR_CHOICES.find((c) => c.id === r.color)?.dot ??
                "bg-amber-500";
              return (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 dark:bg-brand-900"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 h-3 w-3 flex-none rounded-full ${colorClass}`}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-brand-900 dark:text-white">
                        {r.label || "Özel tarih"}
                      </div>
                      <div className="text-xs text-brand-600 dark:text-brand-300">
                        {formatRange(r.start_date, r.end_date)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800 dark:bg-brand-800 dark:text-brand-100">
                      ₺{Number(r.daily_price).toLocaleString("tr-TR")} / gece
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      disabled={pending}
                      className="rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60 dark:border-rose-500/40 dark:bg-brand-900 dark:text-rose-200 dark:hover:bg-rose-500/10"
                    >
                      Sil
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
