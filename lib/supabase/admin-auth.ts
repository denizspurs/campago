import type { SupabaseClient } from "@supabase/supabase-js";
import { isAllowedAdminEmail } from "@/lib/admin-allowlist";
import { createClient } from "./server";

export type AuthedSupabase =
  | { ok: true; supabase: SupabaseClient; userId: string; email: string }
  | { ok: false; reason: "no-session" | "forbidden" };

/**
 * Server Action / API route koruması.
 * Oturum + ADMIN_EMAILS allowlist kontrolü yapar.
 */
export async function requireAdmin(): Promise<AuthedSupabase> {
  const supabase = createClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { ok: false, reason: "no-session" };
  }

  if (!isAllowedAdminEmail(user.email)) {
    return { ok: false, reason: "forbidden" };
  }

  return { ok: true, supabase, userId: user.id, email: user.email ?? "" };
}

export function adminDeniedMessage(
  reason: "no-session" | "forbidden"
): string {
  return reason === "forbidden"
    ? "Bu hesabın yönetim paneline erişim yetkisi yok."
    : "Oturum bulunamadı. Lütfen yeniden giriş yap.";
}

/**
 * PostgREST / Postgres hata kodlarını kullanıcıya anlamlı mesaja çevirir.
 */
export function describeDbError(err: {
  code?: string | null;
  message?: string | null;
  details?: string | null;
}): string {
  const code = err.code ?? "";
  const msg = err.message ?? "Bilinmeyen hata";

  if (code === "42501" || /row-level security/i.test(msg)) {
    return (
      "RLS reddetti: Supabase'de bu tabloya yetkili admin policy'si tanımlı değil. " +
      "(Postgres code 42501)"
    );
  }
  if (code === "23505") return "Bu kayıt zaten var (unique kısıtlaması).";
  if (code === "23503") return "İlişkili kayıt bulunamadı (foreign key).";
  if (code === "23502") return "Zorunlu bir alan eksik (NOT NULL).";
  if (code === "PGRST301") return "Oturum süresi doldu. Tekrar giriş yap.";

  return msg;
}
