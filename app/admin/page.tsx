import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getAdminStats,
  getCaravans,
  getRecentReservations
} from "@/lib/queries";
import { adminUi } from "@/lib/admin-ui";
import { presentReservation } from "@/lib/reservation-display";
import SignOutButton from "./SignOutButton";

export const metadata = {
  title: "Admin Panel"
};

export const dynamic = "force-dynamic";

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
    { label: "Bu Ayki Kayıt", value: stats.monthReservations },
    { label: "Onay Bekleyen", value: stats.pending },
    { label: "Toplam Araç", value: caravans.length }
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className={adminUi.eyebrow}>Yönetim Paneli</p>
          <h1 className={adminUi.pageTitle}>
            Hoş geldin, {user.email?.split("@")[0]} 👋
          </h1>
          <p className={adminUi.pageSubtitle}>
            Buradan karavan takvimini, fiyatları ve içerikleri yönetebilirsin.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/karavanlar" className={`self-start ${adminUi.btnPrimary}`}>
            🚐 Karavan Yönetimi
          </Link>
          <Link
            href="/admin/yorumlar"
            className="group relative self-start rounded-full bg-sand-500/70 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-sand-500"
            title="Yorum yönetimi şu an devre dışı."
          >
            <span className="inline-flex items-center gap-2">
              💬 Yorum Yönetimi
              <span className="rounded-full bg-slate-900/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Deaktif
              </span>
            </span>
          </Link>
          <Link href="/admin/blog" className={`self-start ${adminUi.btnOutline}`}>
            📝 Blog Yönetimi
          </Link>
          <SignOutButton />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <div key={s.label} className={adminUi.cardSm}>
            <p className={adminUi.statLabel}>{s.label}</p>
            <p className={adminUi.statValue}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className={`${adminUi.card} lg:col-span-2`}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className={adminUi.heading}>Son Kayıtlar</h2>
              <p className={`mt-1 ${adminUi.body}`}>
                Takvimde dolu işaretlenen günler ile müşteri rezervasyonları
                burada listelenir.
              </p>
            </div>
            <span className={adminUi.badge}>Canlı veri</span>
          </div>

          <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/60 p-3 text-sm leading-relaxed text-brand-800 dark:border-brand-700 dark:bg-brand-800/40 dark:text-brand-100">
            <strong className="font-semibold">🔒 Takvim Blokajı:</strong> Araç o
            tarihlerde müşteriye kapalıdır (yedek araç veya bakım için).
            <br />
            <strong className="mt-1 inline-block font-semibold">
              👤 Müşteri Rezervasyonu:
            </strong>{" "}
            Gerçek müşteri talebidir; isim ve tarihler net görünür.
          </div>

          {reservations.length === 0 ? (
            <div className={`mt-4 ${adminUi.emptyState}`}>
              Henüz kayıt yok. Karavan yönetiminden takvime dolu gün
              ekleyebilirsin.
            </div>
          ) : (
            <ul className={`mt-5 space-y-4`}>
              {reservations.map((r) => {
                const info = presentReservation(r);
                return (
                  <li
                    key={r.id}
                    className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm dark:border-brand-700/50 dark:bg-brand-800/50 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-xl dark:bg-brand-700/60"
                          aria-hidden="true"
                        >
                          {info.typeIcon}
                        </span>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-300">
                            {info.typeLabel}
                          </p>
                          <p className="mt-1 text-base font-bold text-brand-900 dark:text-white sm:text-lg">
                            {info.guestName}
                          </p>
                          <p className="mt-1 text-sm text-brand-700 dark:text-brand-200">
                            {info.typeHint}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${info.statusCls}`}
                      >
                        {info.statusLabel}
                      </span>
                    </div>

                    <dl className="mt-4 grid gap-3 border-t border-brand-100 pt-4 dark:border-brand-700/50 sm:grid-cols-2">
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-300">
                          Karavan
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-brand-900 dark:text-white">
                          {info.caravanName}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-300">
                          Süre
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-brand-900 dark:text-white">
                          {info.nightLabel}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-semibold uppercase tracking-wider text-brand-500 dark:text-brand-300">
                          Tarih Aralığı
                        </dt>
                        <dd className="mt-1 text-sm leading-relaxed text-brand-800 dark:text-brand-100">
                          {info.dateRange}
                        </dd>
                      </div>
                    </dl>
                  </li>
                );
              })}
            </ul>
          )}

          <p className={`mt-4 ${adminUi.bodyMuted}`}>
            Detaylı takvim için{" "}
            <Link
              href="/admin/karavanlar"
              className="font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-200"
            >
              Karavan Yönetimi
            </Link>{" "}
            sayfasına git.
          </p>
        </div>

        <div className={adminUi.card}>
          <h2 className={adminUi.heading}>Karavanlar</h2>
          {caravans.length === 0 ? (
            <p className={`mt-4 ${adminUi.body}`}>Henüz karavan eklenmemiş.</p>
          ) : (
            <ul className={`mt-4 ${adminUi.divide}`}>
              {caravans.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand-900 dark:text-white">
                      {c.name}
                    </p>
                    <p className={`mt-0.5 ${adminUi.bodyMuted}`}>
                      📍 {c.location}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-brand-700 dark:text-brand-100">
                    ₺{Number(c.daily_price ?? 0).toLocaleString("tr-TR")}
                    <span className="block text-[10px] font-medium text-brand-500 dark:text-brand-300">
                      / gün
                    </span>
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
