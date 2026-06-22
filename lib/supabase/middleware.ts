import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAllowedAdminEmail } from "@/lib/admin-allowlist";

type CookieToSet = { name: string; value: string; options?: CookieOptions };

function adminLoginRedirect(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = "/admin/giris";
  url.searchParams.set("redirect", pathname);
  return NextResponse.redirect(url);
}

/** Supabase yokken veya hata verirken admin dışı sayfalar açık kalsın. */
function passthrough(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/giris") {
    return adminLoginRedirect(request, pathname);
  }
  return NextResponse.next({ request });
}

export async function updateSession(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error(
      "[middleware] NEXT_PUBLIC_SUPABASE_URL veya ANON_KEY eksik — Vercel Environment Variables kontrol et."
    );
    return passthrough(request);
  }

  let supabaseResponse = NextResponse.next({ request });

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        }
      }
    });

    const {
      data: { user }
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;

    if (pathname.startsWith("/admin") && pathname !== "/admin/giris" && !user) {
      return adminLoginRedirect(request, pathname);
    }

    if (
      pathname.startsWith("/admin") &&
      pathname !== "/admin/giris" &&
      user &&
      !isAllowedAdminEmail(user.email)
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/giris";
      url.searchParams.set("error", "forbidden");
      return NextResponse.redirect(url);
    }

    // Giriş yapmış ve yetkili kullanıcıyı panele yönlendir.
    // Yetkisiz kullanıcıyı burada /admin'e gönderme — redirect döngüsü oluşur.
    if (
      pathname === "/admin/giris" &&
      user &&
      isAllowedAdminEmail(user.email)
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin";
      url.search = "";
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  } catch (error) {
    console.error("[middleware/supabase]", error);
    return passthrough(request);
  }
}
