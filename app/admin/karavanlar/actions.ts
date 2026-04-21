"use server";

import { revalidatePath } from "next/cache";
import { describeDbError, requireAdmin } from "@/lib/supabase/admin-auth";

export type AdminActionState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/galeri");
  revalidatePath("/karavanlar/sg4");
  revalidatePath("/admin");
  revalidatePath("/admin/karavanlar");
}

export type MonthlyPriceInput = {
  year: number;
  month: number; // 1-12
  /** null/undefined ise o ay için kayıt SİLİNİR (varsayılana düşer) */
  daily_price: number | null;
};

/**
 * Bir yıla ait 12 ayın fiyatlarını tek seferde senkronlar.
 * - Pozitif değerler upsert edilir.
 * - null/0 değerler kaldırılır → o ay varsayılan flote fiyatına düşer.
 */
export async function saveMonthlyPrices(
  year: number,
  rows: MonthlyPriceInput[]
): Promise<AdminActionState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return {
      status: "error",
      message: "Oturum bulunamadı. Lütfen yeniden giriş yap."
    };
  }
  const { supabase } = auth;

  if (!Number.isInteger(year) || year < 2020 || year > 2100) {
    return { status: "error", message: "Geçersiz yıl." };
  }

  const toUpsert: { year: number; month: number; daily_price: number }[] = [];
  const toDelete: number[] = [];

  for (const row of rows) {
    if (row.month < 1 || row.month > 12) continue;
    const price = Number(row.daily_price);
    if (!row.daily_price || !Number.isFinite(price) || price <= 0) {
      toDelete.push(row.month);
    } else {
      toUpsert.push({ year, month: row.month, daily_price: price });
    }
  }

  if (toUpsert.length > 0) {
    const { error } = await supabase
      .from("monthly_prices")
      .upsert(toUpsert, { onConflict: "year,month" });
    if (error) {
      console.error("[saveMonthlyPrices/upsert]", error);
      return { status: "error", message: describeDbError(error) };
    }
  }

  if (toDelete.length > 0) {
    const { error } = await supabase
      .from("monthly_prices")
      .delete()
      .eq("year", year)
      .in("month", toDelete);
    if (error) {
      console.error("[saveMonthlyPrices/delete]", error);
      return { status: "error", message: describeDbError(error) };
    }
  }

  revalidateAll();
  return { status: "success", message: "Aylık fiyatlar kaydedildi." };
}

function isValidISODate(s: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

/**
 * Flotedeki TÜM karavanların günlük fiyatını aynı değere günceller.
 * Hilton modeli: müşteri tek fiyat görür; hepsini senkron tutarız.
 */
export async function updateFleetPrice(price: number): Promise<AdminActionState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return { status: "error", message: "Oturum bulunamadı. Lütfen yeniden giriş yap." };
  }

  if (!Number.isFinite(price) || price <= 0) {
    return { status: "error", message: "Geçerli bir fiyat gir." };
  }

  const { error } = await auth.supabase
    .from("caravans")
    .update({ daily_price: price })
    .not("id", "is", null);

  if (error) {
    console.error("[updateFleetPrice]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return { status: "success", message: "Flote fiyatı güncellendi." };
}

// ---------- Rezervasyon (takvim) ----------

export async function blockCaravanDates(input: {
  caravanId: string;
  startDate: string;
  endDate: string;
  customerName?: string;
}): Promise<AdminActionState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return { status: "error", message: "Oturum bulunamadı. Lütfen yeniden giriş yap." };
  }
  const { supabase } = auth;

  const { caravanId, startDate, endDate } = input;
  const customerName = (input.customerName ?? "").trim() || "Bloklu (Admin)";

  if (!caravanId || !isValidISODate(startDate) || !isValidISODate(endDate)) {
    return { status: "error", message: "Geçerli tarih aralığı seç." };
  }
  if (startDate > endDate) {
    return { status: "error", message: "Başlangıç tarihi bitişten sonra olamaz." };
  }

  const { data: overlaps, error: overlapErr } = await supabase
    .from("reservations")
    .select("id")
    .eq("caravan_id", caravanId)
    .neq("status", "cancelled")
    .lte("start_date", endDate)
    .gte("end_date", startDate)
    .limit(1);

  if (overlapErr) {
    console.error("[blockCaravanDates/overlap]", overlapErr);
    return { status: "error", message: describeDbError(overlapErr) };
  }
  if (overlaps && overlaps.length > 0) {
    return {
      status: "error",
      message: "Bu aralıkta zaten kayıt var. Önce mevcut rezervasyonu silin."
    };
  }

  const { error } = await supabase.from("reservations").insert({
    caravan_id: caravanId,
    customer_name: customerName,
    start_date: startDate,
    end_date: endDate,
    status: "approved"
  });

  if (error) {
    console.error("[blockCaravanDates/insert]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return { status: "success", message: "Tarih aralığı dolu olarak kaydedildi." };
}

// ---------- Özel tarih fiyatları (bayram vb.) ----------

export type SpecialPriceInput = {
  label?: string | null;
  start_date: string;
  end_date: string;
  daily_price: number;
  color?: string | null;
};

const ALLOWED_COLORS = new Set([
  "amber",
  "rose",
  "violet",
  "sky",
  "emerald",
  "sand"
]);

export async function createSpecialPrice(
  input: SpecialPriceInput
): Promise<AdminActionState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return {
      status: "error",
      message: "Oturum bulunamadı. Lütfen yeniden giriş yap."
    };
  }
  const { supabase } = auth;

  const { label, start_date, end_date, daily_price, color } = input;

  if (!isValidISODate(start_date) || !isValidISODate(end_date)) {
    return { status: "error", message: "Geçerli tarih aralığı seç." };
  }
  if (start_date > end_date) {
    return {
      status: "error",
      message: "Başlangıç tarihi bitişten sonra olamaz."
    };
  }
  const price = Number(daily_price);
  if (!Number.isFinite(price) || price <= 0) {
    return { status: "error", message: "Geçerli bir günlük fiyat gir." };
  }

  const safeColor =
    color && ALLOWED_COLORS.has(color) ? color : "amber";

  const { error } = await supabase.from("special_prices").insert({
    label: label?.trim() || null,
    start_date,
    end_date,
    daily_price: price,
    color: safeColor
  });

  if (error) {
    console.error("[createSpecialPrice]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return { status: "success", message: "Özel fiyat kaydedildi." };
}

export async function deleteSpecialPrice(
  id: string
): Promise<AdminActionState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return {
      status: "error",
      message: "Oturum bulunamadı. Lütfen yeniden giriş yap."
    };
  }

  const { error } = await auth.supabase
    .from("special_prices")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("[deleteSpecialPrice]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return { status: "success", message: "Özel fiyat silindi." };
}

export async function deleteReservation(id: string): Promise<AdminActionState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return { status: "error", message: "Oturum bulunamadı. Lütfen yeniden giriş yap." };
  }

  const { error } = await auth.supabase.from("reservations").delete().eq("id", id);
  if (error) {
    console.error("[deleteReservation]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return { status: "success", message: "Rezervasyon silindi." };
}
