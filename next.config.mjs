/** @type {import('next').NextConfig} */

// Supabase projenin hostname'ini .env.local'deki NEXT_PUBLIC_SUPABASE_URL
// değerinden otomatik çıkarıp remotePatterns'a ekliyoruz. Böylece
// `photos` bucket'ından gelen görseller `next/image` ile yüklenebilir.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = (() => {
  try {
    return supabaseUrl ? new URL(supabaseUrl).hostname : null;
  } catch {
    return null;
  }
})();

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "source.unsplash.com" },
      ...(supabaseHost
        ? [
            {
              protocol: "https",
              hostname: supabaseHost,
              pathname: "/storage/v1/object/public/**"
            }
          ]
        : [])
    ]
  }
};

export default nextConfig;
