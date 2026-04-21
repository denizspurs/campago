import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getAdminStats,
  getCaravans,
  getRecentReservations
} from "@/lib/queries";
import SignOutButton from "./SignOutButton";

export const metadata = {
  title: "Admin Panel"
};

export const dynamic = "force-dynamic";

const DATE_FMT = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "short"
});

function formatRange(start: string, end: string) {
  try {
    const s = DATE_FMT.format(new Date(start));
    const e = DATE_FMT.format(new Date(end));
    return `${s} – ${e}`;
  } catch {
    return `${start} – ${end}`;
  }
}

function statusBadge(status: string) {
  const s = status?.toLowerCase();
  if (s === "approved" || s === "onaylandi" || s === "onaylandı")
    return { label: "Onaylandı", cls: "bg-emerald-100 text-emerald-700" };
  if (s === "pending" || s === "bekliyor")
    return { label: "Bekliyor", cls: "bg-amber-100 text-amber-700" };
  if (s === "cancelled" || s === "canceled" || s === "iptal")
    return { label: "İptal", cls: "bg-red-100 text-red-700" };
  return { label: status ?? "-", cls: "bg-brand-50 text-brand-700" };
}

export default async function AdminPage() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/giris");
  }

  const [stats, caravans, reservations] = await Promise.all([
    getAdminStats(),
    getCaravans(5),
    getRecentReservations(5)
  ]);

  const statCards = [
    { label: "Aktif Karavan", value: stats.caravans },
    { label: "Bu Ayki Rezervasyon", value: stats.monthReservations },
    { label: "Bekleyen Talep", value: stats.pending },
    { label: "Toplam Araç", value: caravans.length }
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
            Yönetim Paneli
          </p>
          <h1 className="mt-1 text-3xl font-bold text-brand-900 sm:text-4xl">
            Hoş geldin, {user.email?.split("@")[0]} 👋
          </h1>
          <p className="mt-2 text-sm text-brand-800/80">
            Veriler Supabase üzerinden canlı olarak okunuyor.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/karavanlar"
            className="self-start rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700"
          >
            🚐 Karavan Yönetimi
          </Link>
          <Link
            href="/admin/yorumlar"
            className="group relative self-start rounded-full bg-sand-500/70 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-sand-500"
            title="Yorum yönetimi şu an devre dışı — ana sayfadaki yorumlar çalışmaya devam ediyor."
          >
            <span className="inline-flex items-center gap-2">
              💬 Yorum Yönetimi
              <span className="rounded-full bg-slate-900/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Deaktif
              </span>
            </span>
          </Link>
          <Link
            href="/admin/blog"
            className="self-start rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50"
          >
            📝 Blog Yönetimi
          </Link>
          <SignOutButton />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-brand-600">
              {s.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-brand-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-900">Son Rezervasyonlar</h2>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              Canlı veri
            </span>
          </div>

          {reservations.length === 0 ? (
            <div className="mt-4 grid place-items-center rounded-xl border border-dashed border-brand-200 p-8 text-sm text-brand-700">
              Henüz rezervasyon yok.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-brand-600">
                    <th className="py-2 font-semibold">No</th>
                    <th className="py-2 font-semibold">Müşteri</th>
                    <th className="py-2 font-semibold">Karavan</th>
                    <th className="py-2 font-semibold">Tarih</th>
                    <th className="py-2 font-semibold">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-100">
                  {reservations.map((b) => {
                    const badge = statusBadge(b.status);
                    return (
                      <tr key={b.id} className="text-brand-900">
                        <td className="py-3 font-mono text-xs text-brand-700">
                          {b.id.slice(0, 8)}
                        </td>
                        <td className="py-3">{b.customer_name}</td>
                        <td className="py-3">{b.caravans?.name ?? "—"}</td>
                        <td className="py-3 text-brand-700">
                          {formatRange(b.start_date, b.end_date)}
                        </td>
                        <td className="py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-brand-900">Karavanlar</h2>
          {caravans.length === 0 ? (
            <p className="mt-4 text-sm text-brand-700">Henüz karavan eklenmemiş.</p>
          ) : (
            <ul className="mt-4 divide-y divide-brand-100">
              {caravans.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-brand-900">{c.name}</p>
                    <p className="text-xs text-brand-700">📍 {c.location}</p>
                  </div>
                  <span className="text-sm font-semibold text-brand-700">
                    ₺{Number(c.daily_price ?? 0).toLocaleString("tr-TR")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
