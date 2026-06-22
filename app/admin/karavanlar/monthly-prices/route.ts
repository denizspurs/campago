import { NextResponse } from "next/server";
import { getMonthlyPrices } from "@/lib/queries";
import { adminDeniedMessage, requireAdmin } from "@/lib/supabase/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json(
      { error: adminDeniedMessage(auth.reason) },
      { status: auth.reason === "forbidden" ? 403 : 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const yearParam = Number(searchParams.get("year"));
  const year =
    Number.isInteger(yearParam) && yearParam >= 2020 && yearParam <= 2100
      ? yearParam
      : new Date().getFullYear();

  const rows = await getMonthlyPrices(year);
  return NextResponse.json({ year, rows });
}
