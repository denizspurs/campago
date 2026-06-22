"use client";

import { useState, useTransition } from "react";
import { setRoadStoriesSectionEnabled } from "./actions";

type Props = {
  initialEnabled: boolean;
};

export default function RoadStoriesSectionCard({ initialEnabled }: Props) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  function toggle() {
    const next = !enabled;
    setMessage(null);
    start(async () => {
      const res = await setRoadStoriesSectionEnabled(next);
      if (res.status === "success") {
        setEnabled(next);
        setMessage({ kind: "ok", text: res.message });
      } else if (res.status === "error") {
        setMessage({ kind: "err", text: res.message });
      }
    });
  }

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm dark:border-brand-700/40 dark:bg-brand-900">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-500 dark:text-brand-300">
            Ana Sayfa Görünürlüğü
          </p>
          <h2 className="mt-1 text-lg font-semibold text-brand-900 dark:text-white">
            Yol Hikayeleri bölümü
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-brand-700 dark:text-brand-200">
            Ana sayfadaki blog / yol hikayeleri alanını açıp kapatabilirsin.
            Kapalıyken yazılar veritabanında kalır; sadece vitrinde görünmez.
          </p>
          <p className="mt-2 text-xs text-brand-600 dark:text-brand-300">
            Durum:{" "}
            <span
              className={
                enabled
                  ? "font-semibold text-emerald-700 dark:text-emerald-300"
                  : "font-semibold text-brand-700 dark:text-brand-200"
              }
            >
              {enabled ? "Yayında" : "Gizli"}
            </span>
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Yol Hikayeleri bölümünü aç veya kapat"
          disabled={pending}
          onClick={toggle}
          className={`relative inline-flex h-11 w-[4.5rem] shrink-0 items-center rounded-full border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-brand-900 ${
            enabled
              ? "border-brand-500 bg-brand-600"
              : "border-brand-200 bg-brand-100 dark:border-brand-700 dark:bg-brand-800"
          }`}
        >
          <span
            className={`inline-block h-8 w-8 transform rounded-full bg-white shadow transition ${
              enabled ? "translate-x-8" : "translate-x-1"
            }`}
          />
        </button>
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
