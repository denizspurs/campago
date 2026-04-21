# Campago 🚐

Next.js 14 (App Router), Tailwind CSS ve Supabase ile hazırlanmış karavan kiralama sitesi.

## Özellikler

- **Next.js 14 App Router** + TypeScript
- **Tailwind CSS** ile responsive, modern tasarım
- **Supabase** — tüm içerik (karavanlar, bloglar, yorumlar, rezervasyonlar) canlı DB'den
- `/admin` **Supabase Auth** ile korumalı, middleware tabanlı
- Server Actions ile gerçek CRUD (blog ekle/sil)
- Sayfalar: Ana Sayfa, Galeri, Hakkımızda, S.S.S., Admin, Admin Giriş, Blog Yönetimi
- Her sayfada sabit **WhatsApp iletişim butonu**
- Müşterilere **admin linki görünmez**; rota sadece URL'den doğrudan erişilebilir ve auth ister

## Kurulum

### 1. Bağımlılıkları yükle

```bash
npm install
```

### 2. Ortam değişkenleri

`.env.local.example` dosyasını `.env.local` olarak kopyala:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_WHATSAPP_NUMBER=905555555555
```

### 3. Supabase Şeması

Aşağıdaki SQL'i Supabase **SQL Editor**'de çalıştır. (Kolon adların farklıysa kodu da uyarla: `lib/types.ts` + `lib/queries.ts`.)

```sql
-- Karavanlar
create table if not exists public.caravans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  capacity int not null default 2,
  beds int not null default 2,
  daily_price numeric not null default 0,
  location text not null,
  image text,
  gallery text[] default '{}',
  features text[] default '{}',
  description text,
  created_at timestamptz not null default now()
);

-- Rezervasyonlar
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  caravan_id uuid references public.caravans(id) on delete set null,
  customer_name text not null,
  start_date date not null,
  end_date date not null,
  status text not null default 'pending', -- pending | approved | cancelled
  created_at timestamptz not null default now()
);

-- Blog yazıları
create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text,
  image_url text not null,
  excerpt text not null,
  content text not null,
  tag text default 'Genel',
  read_time text default '3 dk',
  created_at timestamptz not null default now()
);

-- Müşteri yorumları
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  route text,
  rating int not null default 5,
  comment text not null,
  created_at timestamptz not null default now()
);
```

### 4. RLS Policy'leri (güvenlik)

Herkes okuyabilsin, sadece **auth olmuş kullanıcılar** (adminler) yazabilsin:

```sql
alter table public.caravans      enable row level security;
alter table public.blogs         enable row level security;
alter table public.testimonials  enable row level security;
alter table public.reservations  enable row level security;

-- Public SELECT
create policy "caravans_read"     on public.caravans     for select using (true);
create policy "blogs_read"        on public.blogs        for select using (true);
create policy "testimonials_read" on public.testimonials for select using (true);

-- Rezervasyonlar sadece admin görsün
create policy "reservations_admin_read"
  on public.reservations for select
  to authenticated using (true);

-- Admin write (tüm tablolar)
create policy "blogs_admin_write"
  on public.blogs for all
  to authenticated using (true) with check (true);

create policy "caravans_admin_write"
  on public.caravans for all
  to authenticated using (true) with check (true);

create policy "testimonials_admin_write"
  on public.testimonials for all
  to authenticated using (true) with check (true);

create policy "reservations_admin_write"
  on public.reservations for all
  to authenticated using (true) with check (true);
```

> Üretimde sadece `profiles.role = 'admin'` olan kullanıcılara yazma hakkı vermeni öneririm; şu anda oturumu olan her kullanıcı yazabilir.

### 4.1 Supabase Storage (görsel yükleme)

Admin panelindeki karavan ve blog formları artık `photos` adlı bir **Storage bucket**'ına dosya yükler. Kurulum için SQL Editor'de:

```sql
-- 1) Public bucket oluştur (görseller direkt URL'den okunabilsin diye)
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

-- 2) Okuma: herkes görsel URL'ini açabilsin
create policy "photos_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'photos');

-- 3) Yazma: sadece giriş yapmış admin kullanıcıları yükleyebilsin
create policy "photos_auth_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'photos');

create policy "photos_auth_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'photos')
  with check (bucket_id = 'photos');

create policy "photos_auth_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'photos');
```

Alternatif olarak Supabase Dashboard → **Storage → New bucket → `photos` (Public)** + **Policies** menüsünden de tanımlayabilirsin. Yüklenen her dosya `photos/caravans/<uuid>.jpg` veya `photos/blogs/<uuid>.png` şeklinde klasörlenir ve `caravans.image`, `caravans.gallery`, `blogs.image_url` kolonlarına tam public URL olarak kaydedilir.

### 5. Admin kullanıcısı oluştur

Supabase panel → **Authentication → Users → Add User** → e-posta + şifre.

### 6. Başlat

```bash
npm run dev
```

- Public: `/`, `/galeri`, `/hakkimizda`, `/sss`
- Admin giriş: `/admin/giris` (navbar'da görünmez, URL'i bilmen gerekir)
- Admin panel: `/admin`
- Blog yönetimi: `/admin/blog`

## Klasör Yapısı

```
app/
├── layout.tsx              # Root layout + Navbar/Footer/WhatsApp
├── page.tsx                # Ana sayfa (Hero + Fleet + Testimonials + Blog + Neden Biz + CTA)
├── galeri/page.tsx         # caravans tablosundan
├── hakkimizda/page.tsx
├── sss/page.tsx
└── admin/                  # Middleware ile korunuyor
    ├── page.tsx            # Panel — stats + reservations + caravans
    ├── SignOutButton.tsx
    ├── giris/page.tsx      # Supabase e-posta/şifre
    └── blog/
        ├── page.tsx        # Blog listesi (server)
        ├── BlogForm.tsx    # Form (useFormState)
        ├── DeleteBlogButton.tsx
        └── actions.ts      # Server Actions: createBlog / deleteBlog

components/
├── Navbar.tsx              # Admin linki YOK
├── Footer.tsx
├── Hero.tsx
├── FleetSection.tsx        # caravans'tan 2 tane (server)
├── Testimonials.tsx        # testimonials tablosundan, marquee (server)
├── BlogSection.tsx         # blogs'tan 3 tane (server)
├── CaravanCard.tsx
├── CaravanGalleryGrid.tsx  # client — lightbox state
├── Lightbox.tsx            # fullscreen görsel önizleme
└── WhatsAppButton.tsx

lib/
├── data.ts                 # Sadece SSS verisi (statik)
├── types.ts                # Supabase tablo tipleri
├── queries.ts              # Server-side sorgular
└── supabase/
    ├── client.ts           # Browser client (@supabase/ssr)
    ├── server.ts           # Server Component client
    └── middleware.ts       # Session yenileme + /admin rota koruma

middleware.ts
```

## Güncelleme Notları

- Navbar'da **admin linki yok** — müşteriler göremez. URL'yi bilen girebilir, oturum yoksa giriş sayfasına yönlenir.
- `FleetSection` Supabase'den **ilk 2 karavanı** öne çıkarır (`created_at asc, limit 2`). 2. kartta "Popüler" rozeti.
- Blog ekle/sil işlemleri **Server Actions** ile çalışır, `revalidatePath('/')` ile ana sayfa anında tazelenir.
- Sayfalarda cache davranışı: `admin/*` ve `galeri` dinamik; ana sayfa componentleri async/server.

## Sırada Ne Var?

- Rol tabanlı yetki (`profiles.role = 'admin'` + RLS'yi sıkılaştır)
- Blog detay sayfası (`/blog/[slug]`)
- Rezervasyon formu (public kullanıcının tarih/karavan seçip talep oluşturması)
- Yüklenen görselleri Storage'dan silme (kayıt silindiğinde dosyaları da temizle)
