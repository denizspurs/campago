import { NextRequest, NextResponse } from "next/server";
import { pingSupabaseProject } from "@/lib/supabase/keepalive";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function isAuthorized(request: NextRequest): boolean {
  if (process.env.NODE_ENV !== "production") return true;

  if (request.headers.get("x-vercel-cron") === "1") return true;

  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  return request.headers.get("authorization") === `Bearer ${secret}`;
}

/** Vercel Cron tarafından tetiklenir; Supabase projesini canlı tutar. */
export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const result = await pingSupabaseProject();

  return NextResponse.json(
    { ok: result.ok, latencyMs: result.latencyMs },
    { status: result.ok ? 200 : 503 }
  );
}
