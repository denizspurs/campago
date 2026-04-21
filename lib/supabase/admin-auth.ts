import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "./server";

export type AuthedSupabase =
  | { ok: true; supabase: SupabaseClient; userId: string }
  | { ok: false; reason: "no-session" };

/**
 * Server Action içinde çağırılır. Aktif oturumu okur, auth olmuş
 * kullanıcıyı döndürür. Null dönerse RLS hatası bekleme; baştan
 * "yetkisiz" mesajı ile dön.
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

  return { ok: true, supabase, userId: user.id };
}

/**
 * PostgREST / Postgres hata kodlarını kullanıcıya anlamlı mesaja çevirir.
 * Özellikle RLS ihlalini (42501) net gösteririz ki Supabase tarafındaki
 * policy eksikliği hemen anlaşılsın.
 */
export function describeDbError(err: {
  code?: string | null;
  message?: string | null;
  details?: string | null;
}): string {
  const code = err.code ?? "";
  const msg = err.message ?? "Bilinmeyen hata";

  // 42501: insufficient_privilege (RLS ya da GRANT eksik)
  if (code === "42501" || /row-level security/i.test(msg)) {
    return (
      "RLS reddetti: Supabase'de bu tabloya 'authenticated' rolü için " +
      "INSERT/UPDATE/DELETE policy'si tanımlı değil. " +
      "(Postgres code 42501)"
    );
  }
  // 23505: unique_violation
  if (code === "23505") return "Bu kayıt zaten var (unique kısıtlaması).";
  // 23503: foreign_key_violation
  if (code === "23503") return "İlişkili kayıt bulunamadı (foreign key).";
  // 23502: not_null_violation
  if (code === "23502") return "Zorunlu bir alan eksik (NOT NULL).";
  // PGRST301: JWT expired / eksik
  if (code === "PGRST301") return "Oturum süresi doldu. Tekrar giriş yap.";

  return msg;
}
