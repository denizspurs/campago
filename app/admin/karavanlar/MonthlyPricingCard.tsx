"use client";

import { useMemo, useState, useTransition } from "react";
import {
  saveMonthlyPrices,
  type MonthlyPriceInput
} from "./actions";
import type { MonthlyPrice } from "@/lib/types";

type Props = {
  initialYear: number;
  initialRows: MonthlyPrice[];
  defaultPrice: number;
};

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

function rowsToMap(rows: MonthlyPrice[]): Record<number, string> {
  const out: Record<number, string> = {};
  for (const r of rows) out[r.month] = String(r.daily_price);
  return out;
}

export default function MonthlyPricingCard({
  initialYear,
  initialRows,
  defaultPrice
}: Props) {
  const [year, setYear] = useState(initialYear);
  const [values, setValues] = useState<Record<number, string>>(() =>
    rowsToMap(initialRows)
  );
  const [initial, setInitial] = useState<Record<number, string>>(() =>
    rowsToMap(initialRows)
  );
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<
    { kind: "ok" | "err"; text: string } | null
  >(null);
  const [loadingYear, setLoadingYear] = useState(false);

  const thisYear = new Date().getFullYear();
  const yearChoices = [thisYear, thisYear + 1, thisYear + 2, thisYear + 3];

  const dirty = useMemo(() => {
    for (let m = 1; m <= 12; m++) {
      if ((values[m] ?? "") !== (initial[m] ?? "")) return true;
    }
    return false;
  }, [values, initial]);

  function setMonth(m: number, v: string) {
    setValues((prev) => ({ ...prev, [m]: v }));
  }

  async function switchYear(nextYear: number) {
    if (nextYear === year) return;
    if (
      dirty &&
      !confirm(
        "Kaydedilmemiş değişikliklerin var. Yıl değiştirirsen kaybolur. Devam?"
      )
    ) {
      return;
    }
    setLoadingYear(true);
    try {
      const res = await fetch(
        `/admin/karavanlar/monthly-prices?year=${nextYear}`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error("Yıl verisi alınamadı");
      const data = (await res.json()) as { rows: MonthlyPrice[] };
      const m = rowsToMap(data.rows ?? []);
      setYear(nextYear);
      setValues(m);
      setInitial(m);
      setMessage(null);
    } catch (e: unknown) {
      setMessage({
        kind: "err",
        text: e instanceof Error ? e.message : "Yıl değiştirilemedi."
      });
    } finally {
      setLoadingYear(false);
    }
  }

  function submit() {
    setMessage(null);
    const payload: MonthlyPriceInput[] = [];
    for (let m = 1; m <= 12; m++) {
      const raw = (values[m] ?? "").trim();
      payload.push({
        year,
        month: m,
        daily_price: raw === "" ? null : Number(raw)
      });
    }
    start(async () => {
      const res = await saveMonthlyPrices(year, payload);
      if (res.status === "success") {
        setMessage({ kind: "ok", text: res.message });
        setInitial({ ...values });
      } else if (res.status === "error") {
        setMessage({ kind: "err", text: res.message });
      }
    });
  }

  function fillAll(v: string) {
    const next: Record<number, string> = {};
    for (let m = 1; m <= 12; m++) next[m] = v;
    setValues(next);
  }

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm dark:border-brand-700/40 dark:bg-brand-900">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
            Aylık Fiyat Listesi
          </p>
          <h2 className="mt-1 text-lg font-semibold text-brand-900 dark:text-white">
            Sezonluk fiyatlandırma
          </h2>
          <p className="mt-1 max-w-xl text-xs text-brand-600 dark:text-brand-300">
            Bir ayı boş bırakırsan o ay için varsayılan{" "}
            <span className="font-semibold">
              ₺{defaultPrice.toLocaleString("tr-TR")}
            </span>{" "}
            / gün kullanılır. Müşteri seçtiği her gecenin ait olduğu ay
            fiyatından ücretlendirilir.
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="inline-flex overflow-hidden rounded-full border border-brand-200 bg-white text-xs dark:border-brand-700 dark:bg-brand-800">
            {yearChoices.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => switchYear(y)}
                disabled={loadingYear}
                className={`px-3 py-1.5 font-semibold transition ${
                  y === year
                    ? "bg-brand-600 text-white"
                    : "text-brand-700 hover:bg-brand-50 dark:text-brand-200 dark:hover:bg-brand-700"
                } disabled:opacity-60`}
              >
                {y}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => fillAll(String(defaultPrice))}
            className="text-[11px] text-brand-600 underline decoration-brand-300 underline-offset-2 hover:text-brand-900 dark:text-brand-300 dark:hover:text-white"
          >
            Tümünü varsayılana doldur
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {MONTHS_TR.map((name, i) => {
          const m = i + 1;
          const raw = values[m] ?? "";
          const numeric = Number(raw);
          const isOverride = raw !== "" && Number.isFinite(numeric) && numeric > 0;
          return (
            <label
              key={m}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition ${
                isOverride
                  ? "border-brand-200 bg-brand-50/40 dark:border-brand-600/60 dark:bg-brand-800/60"
                  : "border-stone-200 bg-white dark:border-brand-700/50 dark:bg-brand-900/40"
              }`}
            >
              <div className="flex min-w-0 flex-col">
                <span className="text-xs font-semibold text-brand-900 dark:text-white">
                  {name}
                </span>
                <span className="text-[10px] text-brand-500 dark:text-brand-400">
                  {isOverride
                    ? `₺${Number(numeric).toLocaleString("tr-TR")} / gün`
                    : `varsayılan · ₺${defaultPrice.toLocaleString("tr-TR")}`}
                </span>
              </div>
              <div className="flex items-center overflow-hidden rounded-lg border border-brand-200 bg-white dark:border-brand-700 dark:bg-brand-900/60">
                <span className="border-r border-brand-100 bg-brand-50 px-2 py-1.5 text-xs font-semibold text-brand-700 dark:border-brand-700 dark:bg-brand-800 dark:text-brand-200">
                  ₺
                </span>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={raw}
                  onChange={(e) => setMonth(m, e.target.value)}
                  placeholder={String(defaultPrice)}
                  className="w-24 border-0 bg-transparent px-2 py-1.5 text-right text-sm font-semibold text-brand-900 outline-none focus:ring-0 dark:text-white"
                />
              </div>
            </label>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="text-xs text-brand-600 dark:text-brand-300">
          {dirty ? (
            <span className="font-semibold text-sand-700 dark:text-sand-300">
              ● Kaydedilmemiş değişiklikler var
            </span>
          ) : (
            <span>Tüm değişiklikler senkron.</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {dirty && (
            <button
              type="button"
              onClick={() => setValues({ ...initial })}
              disabled={pending}
              className="rounded-full border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 dark:border-brand-700 dark:bg-brand-800 dark:text-brand-200"
            >
              Vazgeç
            </button>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={pending || !dirty}
            className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Kaydediliyor…" : "Tümünü Kaydet"}
          </button>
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
