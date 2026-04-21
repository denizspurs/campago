"use server";

import { revalidatePath } from "next/cache";
import { describeDbError, requireAdmin } from "@/lib/supabase/admin-auth";

export type AdminActionState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/yorumlar");
}

export async function createTestimonial(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return { status: "error", message: "Oturum bulunamadı. Lütfen yeniden giriş yap." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const route = String(formData.get("route") ?? "").trim();
  const rating = Math.max(1, Math.min(5, Number(formData.get("rating") ?? 5)));
  const comment = String(formData.get("comment") ?? "").trim();

  if (!name || !comment) {
    return { status: "error", message: "İsim ve yorum zorunlu." };
  }

  const { error } = await auth.supabase.from("testimonials").insert({
    name,
    route: route || null,
    rating,
    comment
  });

  if (error) {
    console.error("[createTestimonial]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return { status: "success", message: "Müşteri yorumu eklendi." };
}

export async function deleteTestimonial(id: string): Promise<AdminActionState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return { status: "error", message: "Oturum bulunamadı. Lütfen yeniden giriş yap." };
  }

  const { error } = await auth.supabase.from("testimonials").delete().eq("id", id);
  if (error) {
    console.error("[deleteTestimonial]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return { status: "success", message: "Yorum silindi." };
}
