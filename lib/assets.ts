import { cache } from "react";
import { createClient } from "./supabase/server";

/**
 * Supabase Storage → `photos` bucket'ının kökünde `favicon.*` adıyla
 * yüklenmiş olan dosyayı bulur, public URL'ini döndürür.
 * Bulamazsa `null` döner; çağıran taraf kendi fallback'ini seçer.
 *
 * React.cache ile memoize edilir; aynı render içinde birden çok yerden
 * çağrılsa bile Storage'a tek bir list isteği atılır.
 */
export const getFaviconUrl = cache(async (): Promise<string | null> => {
  try {
    const supabase = createClient();
    const { data, error } = await supabase.storage
      .from("photos")
      .list("", { limit: 200 });

    if (error || !data) return null;

    const match = data.find(
      (f) =>
        f.id !== null &&
        /^favicon\.(png|ico|svg|webp|jpe?g)$/i.test(f.name)
    );

    if (!match) return null;

    return supabase.storage.from("photos").getPublicUrl(match.name).data
      .publicUrl;
  } catch {
    return null;
  }
});

export function mimeFromUrl(url: string): string | undefined {
  const ext = url.split(".").pop()?.split("?")[0]?.toLowerCase();
  switch (ext) {
    case "png":
      return "image/png";
    case "ico":
      return "image/x-icon";
    case "svg":
      return "image/svg+xml";
    case "webp":
      return "image/webp";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    default:
      return undefined;
  }
}
