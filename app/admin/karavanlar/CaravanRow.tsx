"use client";

import { useMemo, useState } from "react";
import ReservationCalendar from "./ReservationCalendar";
import type { Caravan, Reservation } from "@/lib/types";

type Props = {
  /** Sıra numarası (1, 2, …) — araç etiketinde gösterilir */
  index: number;
  caravan: Caravan;
  reservations: Reservation[];
};

const FAR_FUTURE_CUTOFF = "2090-01-01";

export default function CaravanRow({ index, caravan, reservations }: Props) {
  const [showCalendar, setShowCalendar] = useState(false);

  const { isPassive, activeCount, passiveReservation } = useMemo(() => {
    let passive: Reservation | null = null;
    let active = 0;
    for (const r of reservations) {
      if (r.end_date >= FAR_FUTURE_CUTOFF) passive = r;
      else active += 1;
    }
    return {
      isPassive: Boolean(passive),
      activeCount: active,
      passiveReservation: passive
    };
  }, [reservations]);

  return (
    <li className="py-5 first:pt-0 last:pb-0">
      <div className="flex items-start gap-4">
        <div
          className={`grid h-12 w-12 flex-none place-items-center rounded-xl font-display text-lg font-bold ring-1 ${
            isPassive
              ? "bg-stone-100 text-stone-500 ring-stone-200 dark:bg-brand-800 dark:text-brand-400 dark:ring-brand-700"
              : "bg-brand-50 text-brand-700 ring-brand-100 dark:bg-brand-800 dark:text-brand-100 dark:ring-brand-700"
          }`}
        >
          #{index}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-brand-900 dark:text-white sm:text-base">
              {caravan.name}
            </h3>
            {isPassive ? (
              <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-stone-600 dark:bg-brand-700 dark:text-brand-200">
                Pasif / Yedek
              </span>
            ) : activeCount > 0 ? (
              <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sand-700 dark:bg-sand-500/20 dark:text-sand-200">
                {activeCount} rezervasyon
              </span>
            ) : (
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200">
                Müsait
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-brand-600 dark:text-brand-300">
            <span>📍 {caravan.location}</span>
            <span aria-hidden="true">•</span>
            <span>👥 {caravan.capacity}</span>
            <span aria-hidden="true">•</span>
            <span>🛏️ {caravan.beds}</span>
          </div>

          {isPassive && passiveReservation && (
            <p className="mt-2 text-[11px] text-stone-500 dark:text-brand-300">
              Uzun süreli bloklu:{" "}
              <span className="font-medium">
                {passiveReservation.start_date} → {passiveReservation.end_date}
              </span>
              . Takvimden silersen tekrar aktifleşir.
            </p>
          )}
        </div>

        <div className="flex flex-none flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => setShowCalendar((v) => !v)}
            className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 dark:border-brand-700 dark:bg-brand-800 dark:text-brand-100 dark:hover:bg-brand-700"
          >
            {showCalendar ? "📅 Takvimi Gizle" : "📅 Takvim"}
          </button>
        </div>
      </div>

      {showCalendar && (
        <ReservationCalendar
          caravanId={caravan.id}
          caravanName={`${caravan.name} · #${index}`}
          reservations={reservations}
        />
      )}
    </li>
  );
}
