export type Caravan = {
  id: string;
  name: string;
  slug: string;
  capacity: number;
  beds: number;
  daily_price: number;
  location: string;
  image: string;
  gallery: string[];
  features: string[];
  description: string;
  created_at?: string;
};

export type Blog = {
  id: string;
  title: string;
  slug: string | null;
  image_url: string;
  excerpt: string;
  content: string;
  tag: string;
  read_time: string;
  created_at: string;
};

export type Testimonial = {
  id: string;
  name: string;
  route: string | null;
  rating: number;
  comment: string;
  created_at?: string;
};

export type Reservation = {
  id: string;
  caravan_id: string | null;
  customer_name: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
};

export type ReservationWithCaravan = Reservation & {
  caravans?: { name: string | null } | null;
};

export type MonthlyPrice = {
  year: number;
  month: number; // 1-12
  daily_price: number;
  updated_at?: string;
};

/** "YYYY-MM" → günlük fiyat */
export type PricingMap = Record<string, number>;

/**
 * Özel tarih aralığı fiyatlandırması (bayram, yılbaşı, festival vb.).
 * Monthly_prices'tan ÖNCE uygulanır — aynı güne iki özel aralık denk gelirse
 * son eklenen kazanır (created_at DESC).
 */
export type SpecialPrice = {
  id: string;
  label: string | null;
  start_date: string; // ISO YYYY-MM-DD
  end_date: string; // ISO YYYY-MM-DD (dahil)
  daily_price: number;
  color: string | null; // "amber" | "rose" | "violet" | vb. — UI tonu
  created_at?: string;
};

/**
 * Booking widget'a takvim render'ı için verilen yalın kayıt.
 * Sunucuda Supabase'den gelen SpecialPrice'ı client'a projeksiyonlarken kullanılır.
 */
export type SpecialPriceRange = {
  start: string; // ISO YYYY-MM-DD
  end: string; // ISO YYYY-MM-DD (dahil)
  price: number;
  label: string | null;
  color: string | null;
};
