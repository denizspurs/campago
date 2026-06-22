/** Admin giriş sonrası yalnızca dahili path'lere izin ver. */
export function safeRedirectPath(input: string | null | undefined): string {
  if (!input) return "/admin";
  if (!input.startsWith("/") || input.startsWith("//")) return "/admin";
  if (input.includes("://")) return "/admin";
  if (input.startsWith("/admin/giris")) return "/admin";
  return input;
}
