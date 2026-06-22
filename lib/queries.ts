import { createClient } from "@/lib/supabase/server";
import type {
  Blog,
  Caravan,
  MonthlyPrice,
  PricingMap,
  Reservation,
  ReservationWithCaravan,
  SpecialPrice,
  SpecialPriceRange,
  Testimonial
} from "@/lib/types";
import { ROAD_STORIES_SETTING_KEY } from "@/lib/site-settings";

export type FleetInfo = {
  /** Müşteriye gösterilen tek ürün — ilk (en eski) kayıttan türetilir */
  showcase: Caravan;
  /** Flotede kaç fiziksel araç var (aktif + yedek dahil) */
  totalUnits: number;
  /** Varsayılan günlük fiyat (ilk kayıttan) — aylık override yoksa kullanılır */
  dailyPrice: number;
  /**
   * Tüm ünitelerde aynı gün dolu ise o gün müşteri için "dolu" sayılır.
   * ISO (YYYY-MM-DD) gün listesi döner.
   */
  bookedDates: string[];
  /**
   * "YYYY-MM" → günlük fiyat. Bir ay için kayıt yoksa widget defaultPrice
   * kullanır.
   */
  pricingMap: PricingMap;
  /** Bayram/yılbaşı gibi özel tarih aralıkları. Takvimde renkli yanar. */
  specialPrices: SpecialPriceRange[];
};

/**
 * Müşteriye gösterilecek tek SG4 ürününü ve fleet-wide availability'i döndürür.
 *
 * Strateji (Hilton modeli):
 * - İçerik (isim, açıklama, galeri, özellikler): ilk karavan kaydı.
 * - Fiyat: ilk karavan kaydının daily_price'ı (admin paneli tüm kayıtların
 *   fiyatını aynı anda günceller).
 * - Availability: `reservations` tablosundaki aktif tüm kayıtlar günlere
 *   açılır, sadece TÜM ünitelerin o gün dolu olduğu günler müşteri için
 *   "dolu" kabul edilir. Yedek araçları "uzun süreli booked" olarak
 *   işaretlersen, onların dolu günleri her zaman birleşime dahildir — boşta
 *   kalan aktif araçlar günün müsait görünmesini sağlar.
 */
export async function getFleetInfo(): Promise<FleetInfo | null> {
  const supabase = createClient();
  const today = new Date().toISOString().slice(0, 10);

  const [caravansRes, reservationsRes, monthlyRes, specialRes] =
    await Promise.all([
      supabase
        .from("caravans")
        .select("*")
        .order("created_at", { ascending: true }),
      supabase
        .from("reservations")
        .select("caravan_id,start_date,end_date,status")
        .neq("status", "cancelled")
        .gte("end_date", today),
      supabase.from("monthly_prices").select("year,month,daily_price"),
      supabase
        .from("special_prices")
        .select("id,label,start_date,end_date,daily_price,color,created_at")
        .gte("end_date", today)
        .order("created_at", { ascending: true })
    ]);

  if (caravansRes.error) {
    console.error("[getFleetInfo/caravans]", caravansRes.error.message);
    return null;
  }

  const caravans = (caravansRes.data as Caravan[]) ?? [];
  if (caravans.length === 0) return null;

  const showcase = caravans[0];
  const totalUnits = caravans.length;
  const dailyPrice = Number(showcase.daily_price ?? 0);

  // Aylık fiyat map: "YYYY-MM" -> price. Tablo yoksa/hata olursa boş map.
  const pricingMap: PricingMap = {};
  if (monthlyRes.error) {
    // Tablo henüz oluşturulmamışsa PostgREST 42P01 döner — sessizce geç.
    if (monthlyRes.error.code !== "42P01") {
      console.error("[getFleetInfo/monthly]", monthlyRes.error.message);
    }
  } else {
    for (const row of (monthlyRes.data as MonthlyPrice[]) ?? []) {
      const key = `${row.year}-${String(row.month).padStart(2, "0")}`;
      pricingMap[key] = Number(row.daily_price);
    }
  }

  // Özel tarih aralıkları (bayram, yılbaşı vb.) — tablo yoksa sessizce geç.
  const specialPrices: SpecialPriceRange[] = [];
  if (specialRes.error) {
    if (specialRes.error.code !== "42P01") {
      console.error("[getFleetInfo/special]", specialRes.error.message);
    }
  } else {
    for (const row of (specialRes.data as SpecialPrice[]) ?? []) {
      specialPrices.push({
        start: row.start_date,
        end: row.end_date,
        price: Number(row.daily_price),
        label: row.label ?? null,
        color: row.color ?? "amber"
      });
    }
  }

  // Her aracın dolu günlerini kendi Set'ine topla
  const perUnit: Record<string, Set<string>> = {};
  for (const c of caravans) perUnit[c.id] = new Set<string>();

  if (reservationsRes.error) {
    console.error(
      "[getFleetInfo/reservations]",
      reservationsRes.error.message
    );
  } else {
    for (const r of (reservationsRes.data as Reservation[]) ?? []) {
      if (!r.caravan_id) continue;
      const bucket = perUnit[r.caravan_id];
      if (!bucket) continue;
      const start = new Date(r.start_date + "T00:00:00");
      const end = new Date(r.end_date + "T00:00:00");
      for (
        let d = new Date(start);
        d.getTime() <= end.getTime();
        d.setDate(d.getDate() + 1)
      ) {
        bucket.add(d.toISOString().slice(0, 10));
      }
    }
  }

  // Fleet-wide "dolu" = TÜM aracın o günü dolu olması (hepsinin kesişimi)
  const blocked = new Set<string>();
  const ids = Object.keys(perUnit);
  if (ids.length > 0) {
    const first = perUnit[ids[0]];
    for (const day of first) {
      let allBusy = true;
      for (let i = 1; i < ids.length; i++) {
        if (!perUnit[ids[i]].has(day)) {
          allBusy = false;
          break;
        }
      }
      if (allBusy) blocked.add(day);
    }
  }

  return {
    showcase,
    totalUnits,
    dailyPrice,
    bookedDates: Array.from(blocked).sort(),
    pricingMap,
    specialPrices
  };
}

/**
 * Admin paneli için: tüm özel tarih aralıklarını (geçmiş dahil) döner.
 */
export async function getSpecialPrices(): Promise<SpecialPrice[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("special_prices")
    .select("id,label,start_date,end_date,daily_price,color,created_at")
    .order("start_date", { ascending: true });

  if (error) {
    if (error.code !== "42P01") {
      console.error("[getSpecialPrices]", error.message);
    }
    return [];
  }
  return (data as SpecialPrice[]) ?? [];
}

/**
 * Admin paneli için: belirli bir yılın 12 ayı hakkında kayıt döner.
 * Kayıt olmayan ay için listede yer almaz (UI default'a düşer).
 */
export async function getMonthlyPrices(year: number): Promise<MonthlyPrice[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("monthly_prices")
    .select("year,month,daily_price,updated_at")
    .eq("year", year)
    .order("month", { ascending: true });

  if (error) {
    if (error.code !== "42P01") {
      console.error("[getMonthlyPrices]", error.message);
    }
    return [];
  }
  return (data as MonthlyPrice[]) ?? [];
}

export async function getCaravans(limit?: number): Promise<Caravan[]> {
  const supabase = createClient();
  let query = supabase
    .from("caravans")
    .select("*")
    .order("created_at", { ascending: true });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) {
    console.error("[getCaravans]", error.message);
    return [];
  }
  return (data as Caravan[]) ?? [];
}

export async function getCaravanBySlug(slug: string): Promise<Caravan | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("caravans")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("[getCaravanBySlug]", error.message);
    return null;
  }
  return (data as Caravan) ?? null;
}

export async function getReservationsForCaravan(
  caravanId: string
): Promise<Reservation[]> {
  const supabase = createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("reservations")
    .select("*")
    .eq("caravan_id", caravanId)
    .neq("status", "cancelled")
    .gte("end_date", today)
    .order("start_date", { ascending: true });

  if (error) {
    console.error("[getReservationsForCaravan]", error.message);
    return [];
  }
  return (data as Reservation[]) ?? [];
}

/** Ana sayfadaki "Yol Hikayeleri" bölümü açık mı? Tablo yoksa veya kayıt yoksa kapalı. */
export async function getRoadStoriesSectionEnabled(): Promise<boolean> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", ROAD_STORIES_SETTING_KEY)
    .maybeSingle();

  if (error) {
    if (error.code !== "42P01") {
      console.error("[getRoadStoriesSectionEnabled]", error.message);
    }
    return false;
  }

  return data?.value === true;
}

export async function getBlogs(limit?: number): Promise<Blog[]> {
  const supabase = createClient();
  let query = supabase
    .from("blogs")
    .select("*")
    .order("created_at", { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) {
    console.error("[getBlogs]", error.message);
    return [];
  }
  return (data as Blog[]) ?? [];
}

export async function getTestimonials(limit?: number): Promise<Testimonial[]> {
  const supabase = createClient();
  let query = supabase
    .from("testimonials")
    .select("*")
    .order("created_at", { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) {
    console.error("[getTestimonials]", error.message);
    return [];
  }
  return (data as Testimonial[]) ?? [];
}

export async function getRecentReservations(
  limit = 5
): Promise<ReservationWithCaravan[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("reservations")
    .select("*, caravans ( name )")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[getRecentReservations]", error.message);
    return [];
  }
  return (data as ReservationWithCaravan[]) ?? [];
}

export async function getReservationsGroupedByCaravan(): Promise<
  Record<string, Reservation[]>
> {
  const supabase = createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("reservations")
    .select("*")
    .neq("status", "cancelled")
    .gte("end_date", today)
    .order("start_date", { ascending: true });

  if (error) {
    console.error("[getReservationsGroupedByCaravan]", error.message);
    return {};
  }

  const map: Record<string, Reservation[]> = {};
  for (const r of (data as Reservation[]) ?? []) {
    if (!r.caravan_id) continue;
    (map[r.caravan_id] ??= []).push(r);
  }
  return map;
}

export async function getAdminStats() {
  const supabase = createClient();
  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);

  const [caravansCount, monthRes, pendingRes] = await Promise.all([
    supabase.from("caravans").select("*", { count: "exact", head: true }),
    supabase
      .from("reservations")
      .select("*", { count: "exact", head: true })
      .gte("created_at", firstOfMonth),
    supabase
      .from("reservations")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending")
  ]);

  return {
    caravans: caravansCount.count ?? 0,
    monthReservations: monthRes.count ?? 0,
    pending: pendingRes.count ?? 0
  };
}
