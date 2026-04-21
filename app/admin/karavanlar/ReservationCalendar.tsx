"use client";

import { useMemo, useState, useTransition } from "react";
import { blockCaravanDates, deleteReservation } from "./actions";
import type { Reservation } from "@/lib/types";

type Props = {
  caravanId: string;
  caravanName: string;
  reservations: Reservation[];
};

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
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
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
  const ms = fromISO(b).getTime() - fromISO(a).getTime();
  return Math.round(ms / 86400000);
}

const LONG_DATE = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "short",
  year: "numeric"
});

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

export default function ReservationCalendar({
  caravanId,
  caravanName,
  reservations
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
  const [customer, setCustomer] = useState("");
  const [pending, startTx] = useTransition();
  const [message, setMessage] = useState<
    { kind: "ok" | "err"; text: string } | null
  >(null);

  // Dolu günler (mevcut rezervasyonlar)
  const bookedDays = useMemo(() => {
    const set = new Set<string>();
    for (const r of reservations) {
      for (const d of expandRange(r.start_date, r.end_date)) {
        set.add(d);
      }
    }
    return set;
  }, [reservations]);

  // Ayın grid'i (Pzt başlayacak şekilde)
  const gridDays = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    // Pzt = 0 olacak şekilde offset (getDay: Sun=0..Sat=6)
    const firstWeekday = (first.getDay() + 6) % 7;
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
    setMessage(null);
    if (isPast(iso) || bookedDays.has(iso)) return;

    // İlk seçim veya mevcut aralık tamamsa sıfırla
    if (!start || (start && end)) {
      setStart(iso);
      setEnd(null);
      return;
    }

    // İkinci tıklama: aralık oluştur
    if (iso < start) {
      setStart(iso);
      setEnd(null);
      return;
    }

    // Seçilen aralıkta dolu gün var mı?
    const candidate = expandRange(start, iso);
    for (const d of candidate) {
      if (bookedDays.has(d)) {
        setMessage({
          kind: "err",
          text: "Seçilen aralıkta dolu gün var. Farklı bir aralık seç."
        });
        return;
      }
    }
    setEnd(iso);
  }

  function resetSelection() {
    setStart(null);
    setEnd(null);
    setMessage(null);
  }

  function submit() {
    if (!start) return;
    const s = start;
    const e = end ?? start;

    setMessage(null);
    startTx(async () => {
      const res = await blockCaravanDates({
        caravanId,
        startDate: s,
        endDate: e,
        customerName: customer
      });
      if (res.status === "success") {
        setMessage({ kind: "ok", text: res.message });
        setStart(null);
        setEnd(null);
        setCustomer("");
      } else if (res.status === "error") {
        setMessage({ kind: "err", text: res.message });
      }
    });
  }

  function handleDelete(id: string) {
    setMessage(null);
    startTx(async () => {
      const res = await deleteReservation(id);
      if (res.status === "success") {
        setMessage({ kind: "ok", text: res.message });
      } else if (res.status === "error") {
        setMessage({ kind: "err", text: res.message });
      }
    });
  }

  const monthLabel = `${TR_MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;
  const nightCount =
    start && end ? Math.max(1, daysBetween(start, end)) : start ? 1 : 0;

  return (
    <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/40 p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h4 className="text-sm font-semibold text-brand-900">
            📅 Rezervasyon Takvimi
          </h4>
          <p className="text-xs text-brand-600">
            {caravanName} için tarih aralığı seç, dolu olarak işaretle.
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
            }
            aria-label="Önceki ay"
            className="grid h-8 w-8 place-items-center rounded-full border border-brand-200 bg-white text-brand-700 hover:bg-brand-100"
          >
            ←
          </button>
          <div className="min-w-[140px] text-center text-sm font-semibold text-brand-900">
            {monthLabel}
          </div>
          <button
            type="button"
            onClick={() =>
              setCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
            }
            aria-label="Sonraki ay"
            className="grid h-8 w-8 place-items-center rounded-full border border-brand-200 bg-white text-brand-700 hover:bg-brand-100"
          >
            →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wider text-brand-600">
        {TR_WEEKDAYS.map((w) => (
          <div key={w} className="py-1">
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
          const isToday = iso === toISO(today);
          const disabled = past || booked;

          let cls =
            "relative h-10 rounded-lg text-sm transition select-none flex items-center justify-center ";
          if (!inMonth) cls += " text-brand-300 ";
          else cls += " text-brand-900 ";

          if (booked) cls += " bg-red-100 text-red-700 cursor-not-allowed ";
          else if (past) cls += " text-brand-300 cursor-not-allowed ";
          else if (selected) cls += " bg-brand-600 text-white font-semibold shadow-card ";
          else cls += " bg-white hover:bg-brand-100 cursor-pointer ";

          if (isToday && !selected) cls += " ring-2 ring-sand-400 ";

          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => handleClick(iso)}
              className={cls}
              aria-label={iso}
              aria-pressed={selected}
            >
              {d.getDate()}
              {booked && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-red-500"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-brand-700">
        <LegendSwatch className="bg-white ring-1 ring-brand-200" label="Boş" />
        <LegendSwatch className="bg-brand-600" label="Seçili" />
        <LegendSwatch className="bg-red-100 ring-1 ring-red-300" label="Dolu" />
        <LegendSwatch className="ring-2 ring-sand-400" label="Bugün" />
      </div>

      {/* Rezervasyon formu */}
      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-brand-100 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-brand-800">
            {start ? (
              <>
                <span className="font-semibold">
                  {LONG_DATE.format(fromISO(start))}
                </span>
                {end && end !== start && (
                  <>
                    {" – "}
                    <span className="font-semibold">
                      {LONG_DATE.format(fromISO(end))}
                    </span>
                  </>
                )}
                <span className="ml-2 text-xs text-brand-600">
                  ({nightCount} gece)
                </span>
              </>
            ) : (
              <span className="text-brand-600">Başlangıç tarihi seç…</span>
            )}
          </div>
          {start && (
            <button
              type="button"
              onClick={resetSelection}
              className="text-xs text-brand-600 underline hover:text-brand-900"
            >
              Seçimi temizle
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <label className="flex-1 text-xs font-medium text-brand-900">
            <span>Müşteri adı (opsiyonel)</span>
            <input
              type="text"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Boş bırakılırsa 'Bloklu (Admin)'"
              className="mt-1 w-full rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm text-brand-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
            />
          </label>

          <button
            type="button"
            onClick={submit}
            disabled={!start || pending}
            className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Kaydediliyor…" : "Dolu Olarak Kaydet"}
          </button>
        </div>

        {message && (
          <div
            role={message.kind === "err" ? "alert" : "status"}
            className={`rounded-lg border p-2.5 text-xs ${
              message.kind === "err"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {message.text}
          </div>
        )}
      </div>

      {/* Mevcut rezervasyonlar */}
      {reservations.length > 0 && (
        <div className="mt-5">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Yaklaşan / Aktif Rezervasyonlar
          </h5>
          <ul className="mt-2 divide-y divide-brand-100 rounded-xl border border-brand-100 bg-white">
            {reservations.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 p-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-brand-900">{r.customer_name}</p>
                  <p className="text-xs text-brand-600">
                    {LONG_DATE.format(fromISO(r.start_date))} –{" "}
                    {LONG_DATE.format(fromISO(r.end_date))}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  disabled={pending}
                  className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                >
                  🗑 Sil
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function LegendSwatch({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-4 w-4 rounded ${className}`} />
      {label}
    </span>
  );
}
