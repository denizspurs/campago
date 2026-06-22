import type { ReservationWithCaravan } from "@/lib/types";

const LONG_DATE = new Intl.DateTimeFormat("tr-TR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric"
});

/** Admin takviminden eklenen dolu gün kayıtları. */
export function isCalendarBlock(customerName: string | null | undefined): boolean {
  if (!customerName?.trim()) return true;
  const n = customerName.toLowerCase();
  return (
    n.includes("blok") ||
    n.includes("takvim") ||
    n.includes("dolu") ||
    n.includes("kapalı") ||
    n.includes("admin")
  );
}

export function formatReservationDate(iso: string): string {
  try {
    return LONG_DATE.format(new Date(iso + "T12:00:00"));
  } catch {
    return iso;
  }
}

export function formatReservationRange(start: string, end: string): string {
  return `${formatReservationDate(start)} → ${formatReservationDate(end)}`;
}

export function countNights(start: string, end: string): number {
  try {
    const s = new Date(start + "T00:00:00");
    const e = new Date(end + "T00:00:00");
    const diff = Math.round((e.getTime() - s.getTime()) / 86_400_000);
    return Math.max(1, diff + 1);
  } catch {
    return 1;
  }
}

export type ReservationPresentation = {
  typeLabel: string;
  typeHint: string;
  typeIcon: string;
  guestLabel: string;
  guestName: string;
  statusLabel: string;
  statusCls: string;
  caravanName: string;
  dateRange: string;
  nightLabel: string;
};

export function presentReservation(
  r: ReservationWithCaravan
): ReservationPresentation {
  const block = isCalendarBlock(r.customer_name);
  const nights = countNights(r.start_date, r.end_date);
  const status = r.status?.toLowerCase() ?? "";

  let statusLabel = "Kayıtlı";
  let statusCls =
    "bg-brand-100 text-brand-800 dark:bg-brand-800 dark:text-brand-100";

  if (block) {
    statusLabel = "Takvimde Dolu";
    statusCls =
      "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100";
  } else if (
    status === "approved" ||
    status === "onaylandi" ||
    status === "onaylandı"
  ) {
    statusLabel = "Onaylı Rezervasyon";
    statusCls =
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200";
  } else if (status === "pending" || status === "bekliyor") {
    statusLabel = "Onay Bekliyor";
    statusCls =
      "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200";
  } else if (status === "cancelled" || status === "canceled" || status === "iptal") {
    statusLabel = "İptal Edildi";
    statusCls = "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200";
  }

  return {
    typeLabel: block ? "Takvim Blokajı" : "Müşteri Rezervasyonu",
    typeHint: block
      ? "Bu kayıt müşteri değil; takvimde aracı dolu göstermek için işaretlendi."
      : "WhatsApp veya telefon üzerinden gelen gerçek müşteri talebi.",
    typeIcon: block ? "🔒" : "👤",
    guestLabel: block ? "Açıklama" : "Müşteri Adı",
    guestName: block ? "Takvimde dolu (müşteri yok)" : r.customer_name,
    statusLabel,
    statusCls,
    caravanName: r.caravans?.name ?? "Karavan bilgisi yok",
    dateRange: formatReservationRange(r.start_date, r.end_date),
    nightLabel: `${nights} gece`
  };
}
