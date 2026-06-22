"use server";

import { revalidatePath } from "next/cache";
import { describeDbError, requireAdmin } from "@/lib/supabase/admin-auth";
import { ROAD_STORIES_SETTING_KEY } from "@/lib/site-settings";

export type BlogFormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[çğıöşü]/g, (c) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" }[c] ?? c))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/admin/blog");
}

export async function createBlog(
  _prev: BlogFormState,
  formData: FormData
): Promise<BlogFormState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return { status: "error", message: "Oturum bulunamadı. Lütfen yeniden giriş yap." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const imageUrl = String(formData.get("image_url") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const tag = String(formData.get("tag") ?? "").trim() || "Genel";
  const readTime = String(formData.get("read_time") ?? "").trim() || "3 dk";

  if (!title || !imageUrl || !excerpt || !content) {
    return { status: "error", message: "Lütfen zorunlu alanları doldur." };
  }

  const { error } = await auth.supabase.from("blogs").insert({
    title,
    slug: slugify(title),
    image_url: imageUrl,
    excerpt,
    content,
    tag,
    read_time: readTime
  });

  if (error) {
    console.error("[createBlog]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return { status: "success", message: "Blog yazısı eklendi." };
}

export async function deleteBlog(id: string): Promise<BlogFormState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return { status: "error", message: "Oturum bulunamadı. Lütfen yeniden giriş yap." };
  }

  const { error } = await auth.supabase.from("blogs").delete().eq("id", id);
  if (error) {
    console.error("[deleteBlog]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return { status: "success", message: "Blog yazısı silindi." };
}

export async function setRoadStoriesSectionEnabled(
  enabled: boolean
): Promise<BlogFormState> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return { status: "error", message: "Oturum bulunamadı. Lütfen yeniden giriş yap." };
  }

  const { error } = await auth.supabase.from("site_settings").upsert(
    {
      key: ROAD_STORIES_SETTING_KEY,
      value: enabled,
      updated_at: new Date().toISOString()
    },
    { onConflict: "key" }
  );

  if (error) {
    console.error("[setRoadStoriesSectionEnabled]", error);
    return { status: "error", message: describeDbError(error) };
  }

  revalidateAll();
  return {
    status: "success",
    message: enabled
      ? "Yol Hikayeleri bölümü ana sayfada gösteriliyor."
      : "Yol Hikayeleri bölümü ana sayfadan gizlendi."
  };
}
