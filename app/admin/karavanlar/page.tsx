import Link from "next/link";
import {
  getCaravans,
  getMonthlyPrices,
  getReservationsGroupedByCaravan,
  getSpecialPrices
} from "@/lib/queries";
import CaravanRow from "./CaravanRow";
import FleetPriceCard from "./FleetPriceCard";
import MonthlyPricingCard from "./MonthlyPricingCard";
import SpecialPricesCard from "./SpecialPricesCard";

export const metadata = {
  title: "Karavan Yönetimi"
};

export const dynamic = "force-dynamic";

export default async function KaravanYonetimPage() {
  const thisYear = new Date().getFullYear();
  const [caravans, reservationsByCaravan, monthlyRows, specialRows] =
    await Promise.all([
      getCaravans(),
      getReservationsGroupedByCaravan(),
      getMonthlyPrices(thisYear),
      getSpecialPrices()
    ]);

  const currentPrice = Number(caravans[0]?.daily_price ?? 0);
  const totalUnits = caravans.length;

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="text-sm text-brand-700 hover:text-brand-900 dark:text-brand-200"
          >
            ← Panele dön
          </Link>
          <h1 className="mt-1 text-3xl font-bold text-brand-900 dark:text-white sm:text-4xl">
            Flote Yönetimi
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-800/80 dark:text-brand-200">
            Müşteri tek SG4 ürünü görür; arka planda her araç için ayrı takvim
            tutuyoruz. Yedek araçlarını uzun bir aralık seçip dolu işaretleyerek
            pasife alabilirsin.
          </p>
        </div>
        <span className="self-start rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200">
          🟢 Canlı Supabase
        </span>
      </div>

      <div className="mt-8">
        {totalUnits === 0 ? (
          <div className="grid place-items-center rounded-2xl border border-dashed border-brand-200 bg-white p-12 text-center text-sm text-brand-700 dark:border-brand-700 dark:bg-brand-900 dark:text-brand-200">
            Henüz flotede karavan yok. Veritabanına{" "}
            <code className="mx-1 rounded bg-brand-50 px-1.5 py-0.5 text-xs dark:bg-brand-800">
              caravans
            </code>{" "}
            tablosundan kayıt ekleyerek başla.
          </div>
        ) : (
          <div className="space-y-6">
            <FleetPriceCard
              currentPrice={currentPrice}
              totalUnits={totalUnits}
            />

            <MonthlyPricingCard
              initialYear={thisYear}
              initialRows={monthlyRows}
              defaultPrice={currentPrice}
            />

            <SpecialPricesCard
              initialRows={specialRows}
              defaultPrice={currentPrice}
            />

            <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm dark:border-brand-700/40 dark:bg-brand-900">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-brand-900 dark:text-white">
                    Araç Takvimleri
                  </h2>
                  <p className="mt-0.5 text-xs text-brand-600 dark:text-brand-300">
                    Her araç için rezervasyon ve bloklamaları ayrı ayrı yönet.
                  </p>
                </div>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-800 dark:text-brand-200">
                  {totalUnits} araç
                </span>
              </div>

              <ul className="divide-y divide-brand-100 dark:divide-brand-700/40">
                {caravans.map((c, i) => (
                  <CaravanRow
                    key={c.id}
                    index={i + 1}
                    caravan={c}
                    reservations={reservationsByCaravan[c.id] ?? []}
                  />
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
