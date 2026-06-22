"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { adminUi } from "@/lib/admin-ui";

function AdminGirisForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = safeRedirectPath(params.get("redirect"));
  const forbidden = params.get("error") === "forbidden";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(
    forbidden
      ? "Bu hesabın yönetim paneline erişim yetkisi yok. Farklı bir e-posta ile giriş yapın veya yöneticinizle iletişime geçin."
      : null
  );

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setSigningOut(false);
    setError(null);
    router.replace("/admin/giris");
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className={adminUi.label}>
          E-posta
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={adminUi.input}
          placeholder="admin@campago.net.tr"
        />
      </div>

      <div>
        <label htmlFor="password" className={adminUi.label}>
          Şifre
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={adminUi.input}
          placeholder="••••••••"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
          {error}
          {forbidden && (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="mt-3 block w-full rounded-full border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-800 transition hover:bg-red-50 disabled:opacity-60 dark:border-red-500/50 dark:bg-brand-900 dark:text-red-200"
            >
              {signingOut ? "Çıkış yapılıyor…" : "Bu hesaptan çıkış yap"}
            </button>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Giriş yapılıyor…" : "Giriş Yap"}
      </button>
    </form>
  );
}

export default function AdminGirisPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-2xl bg-white p-8 shadow-card ring-1 ring-brand-100 dark:bg-brand-900 dark:ring-brand-700/50">
        <Link href="/" className={`mb-6 inline-flex items-center gap-2 ${adminUi.backLink}`}>
          ← Siteye dön
        </Link>
        <h1 className="text-2xl font-bold text-brand-900 dark:text-white">Admin Girişi</h1>
        <p className={`mt-2 ${adminUi.pageSubtitle}`}>
          Yönetim paneline erişmek için yetkili hesabınla giriş yap.
        </p>

        <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-lg bg-brand-50" />}>
          <AdminGirisForm />
        </Suspense>

        <p className={`mt-6 ${adminUi.bodyMuted}`}>
          Bu alan sadece yetkili personel içindir. Hesap işlemleri için yöneticinle iletişime geç.
        </p>
      </div>
    </section>
  );
}
