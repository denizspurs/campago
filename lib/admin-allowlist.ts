export function getAdminEmailAllowlist(): string[] {
  const raw =
    process.env.ADMIN_EMAILS?.trim() || process.env.ADMIN_EMAIL?.trim() || "";

  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedAdminEmail(email: string | undefined): boolean {
  if (!email) return false;

  const allowlist = getAdminEmailAllowlist();
  // Allowlist boşsa: geriye uyumluluk — giriş yapmış her kullanıcı admin sayılır.
  // Vercel'de ADMIN_EMAILS tanımlandığında kısıtlama devreye girer.
  if (allowlist.length === 0) return true;

  return allowlist.includes(email.trim().toLowerCase());
}
