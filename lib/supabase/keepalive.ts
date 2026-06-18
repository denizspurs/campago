/**
 * Supabase projesinin hareketsizlik nedeniyle duraklatılmasını önlemek için
 * hafif bir sağlık kontrolü. Site mantığından bağımsızdır.
 */
export type KeepaliveResult = {
  ok: boolean;
  latencyMs: number;
  error?: string;
};

export async function pingSupabaseProject(): Promise<KeepaliveResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return { ok: false, latencyMs: 0, error: "missing_env" };
  }

  const start = Date.now();

  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      method: "GET",
      headers: { apikey: key },
      cache: "no-store"
    });

    const latencyMs = Date.now() - start;

    if (!res.ok) {
      return { ok: false, latencyMs, error: `http_${res.status}` };
    }

    return { ok: true, latencyMs };
  } catch (error) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      error: error instanceof Error ? error.message : "fetch_failed"
    };
  }
}
