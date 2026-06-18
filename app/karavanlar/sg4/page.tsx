import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFleetInfo } from "@/lib/queries";
import { getWhatsAppNumber } from "@/lib/contact";
import CaravanDetail from "./CaravanDetail";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const info = await getFleetInfo();
  if (!info) return { title: "Karavan" };

  return {
    title: info.showcase.name,
    description: info.showcase.description?.slice(0, 160)
  };
}

export default async function SG4Page() {
  const info = await getFleetInfo();
  if (!info) notFound();

  const whatsappNumber = getWhatsAppNumber();

  return (
    <CaravanDetail
      showcase={info.showcase}
      dailyPrice={info.dailyPrice}
      totalUnits={info.totalUnits}
      bookedDates={info.bookedDates}
      pricingMap={info.pricingMap}
      specialPrices={info.specialPrices}
      whatsappNumber={whatsappNumber}
    />
  );
}
