"use client";

import { useState, useTransition } from "react";
import { updateFleetPrice } from "./actions";

type Props = {
  currentPrice: number;
  totalUnits: number;
};

/**
 * Flote fiyatı editörü — tek input, tüm araçlara aynı anda uygular.
 */
export default function FleetPriceCard({ currentPrice, totalUnits }: Props) {
  const [price, setPrice] = useState(String(currentPrice || 0));
  const [displayPrice, setDisplayPrice] = useState(currentPrice || 0);
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<
    { kind: "ok" | "err"; text: string } | null
  >(null);

  function submit() {
    setMessage(null);
    const n = Number(price);
    if (!Number.isFinite(n) || n <= 0) {
      setMessage({ kind: "err", text: "Geçerli bir fiyat gir." });
      return;
    }
    start(async () => {
      const res = await updateFleetPrice(n);
      if (res.status === "success") {
        setDisplayPrice(n);
        setMessage({ kind: "ok", text: res.message });
      } else if (res.status === "error") {
        setMessage({ kind: "err", text: res.message });
      }
    });
  }

  const unchanged = Number(price) === displayPrice;

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm dark:border-brand-700/40 dark:bg-brand-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
            Flote Fiyatı
          </p>
          <h2 className="mt-1 text-lg font-semibold text-brand-900 dark:text-white">
            Tüm araçlar için tek günlük fiyat
          </h2>
          <p className="mt-1 text-xs text-brand-600 dark:text-brand-300">
            Kaydettiğinde {totalUnits} aracın hepsine aynı fiyat uygulanır.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-800 dark:text-brand-200">
          {totalUnits} araç
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center overflow-hidden rounded-xl border border-brand-200 bg-white dark:border-brand-700 dark:bg-brand-900/50">
          <span className="border-r border-brand-100 bg-brand-50 px-3 py-2.5 text-sm font-semibold text-brand-700 dark:border-brand-700 dark:bg-brand-800 dark:text-brand-200">
            ₺
          </span>
          <input
            type="number"
            min={1}
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-36 border-0 bg-transparent px-3 py-2.5 text-base font-semibold text-brand-900 outline-none focus:ring-0 dark:text-white"
          />
          <span className="border-l border-brand-100 px-3 py-2.5 text-xs text-brand-500 dark:border-brand-700 dark:text-brand-400">
            / gün
          </span>
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={pending || unchanged}
          className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? "Kaydediliyor…"
            : unchanged
              ? "Değişiklik yok"
              : "Tüm araçlara uygula"}
        </button>

        <div className="ml-auto text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-500 dark:text-brand-300">
            Aktif fiyat
          </p>
          <p className="font-display text-lg font-bold text-brand-900 dark:text-white">
            ₺{displayPrice.toLocaleString("tr-TR")}
          </p>
        </div>
      </div>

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
    </div>
  );
}
