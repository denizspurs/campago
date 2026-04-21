import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";

/**
 * Her request için TEK bir Supabase server client döndürür (React cache).
 * Böylece aynı render/action içinde birden çok yerden çağrılsa da
 * cookie yazımı/okuması tutarlı kalır ve oturum kaybedilmez.
 */
export const createClient = cache(() => {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options: CookieOptions;
          }[]
        ) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component içinden çağrıldığında `cookies().set`
            // throw eder — bu beklenen durum. Oturum yenilemesi
            // middleware tarafından zaten yapılıyor.
          }
        }
      }
    }
  );
});
