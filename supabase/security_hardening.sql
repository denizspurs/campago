-- Güvenlik sıkılaştırma (opsiyonel ama önerilir)
-- Supabase SQL Editor'da çalıştır.
-- ÖNCE: aşağıdaki admin e-postasını kendi adresinle değiştir.

-- 1) Yardımcı: JWT'deki e-posta allowlist'te mi?
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT coalesce(
    (auth.jwt() ->> 'email') = ANY (
      ARRAY[
        'admin@campago.net.tr'
        -- Birden fazla admin: 'diger@campago.net.tr'
      ]::text[]
    ),
    false
  );
$$;

-- 2) Eski geniş policy'leri kaldır (varsa)
DROP POLICY IF EXISTS blogs_admin_write ON public.blogs;
DROP POLICY IF EXISTS caravans_admin_write ON public.caravans;
DROP POLICY IF EXISTS testimonials_admin_write ON public.testimonials;
DROP POLICY IF EXISTS reservations_admin_write ON public.reservations;
DROP POLICY IF EXISTS reservations_admin_read ON public.reservations;
DROP POLICY IF EXISTS site_settings_admin_write ON public.site_settings;

-- 3) Sadece allowlist'teki adminlere yazma
CREATE POLICY blogs_admin_write
  ON public.blogs FOR ALL
  TO authenticated
  USING (public.is_admin_user())
  WITH CHECK (public.is_admin_user());

CREATE POLICY caravans_admin_write
  ON public.caravans FOR ALL
  TO authenticated
  USING (public.is_admin_user())
  WITH CHECK (public.is_admin_user());

CREATE POLICY testimonials_admin_write
  ON public.testimonials FOR ALL
  TO authenticated
  USING (public.is_admin_user())
  WITH CHECK (public.is_admin_user());

CREATE POLICY reservations_admin_read
  ON public.reservations FOR SELECT
  TO authenticated
  USING (public.is_admin_user());

CREATE POLICY reservations_admin_write
  ON public.reservations FOR ALL
  TO authenticated
  USING (public.is_admin_user())
  WITH CHECK (public.is_admin_user());

CREATE POLICY site_settings_admin_write
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin_user())
  WITH CHECK (public.is_admin_user());

-- 4) Storage: sadece admin yüklesin/silsin
DROP POLICY IF EXISTS photos_auth_insert ON storage.objects;
DROP POLICY IF EXISTS photos_auth_update ON storage.objects;
DROP POLICY IF EXISTS photos_auth_delete ON storage.objects;

CREATE POLICY photos_admin_insert
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'photos' AND public.is_admin_user());

CREATE POLICY photos_admin_update
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'photos' AND public.is_admin_user())
  WITH CHECK (bucket_id = 'photos' AND public.is_admin_user());

CREATE POLICY photos_admin_delete
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'photos' AND public.is_admin_user());

-- 5) Supabase Dashboard → Authentication → Providers:
--    "Enable email signup" KAPALI olsun (sadece panelden kullanıcı ekle).
