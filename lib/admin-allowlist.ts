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
  if (allowlist.length === 0) {
    if (process.env.NODE_ENV === "production") return false;
    return true;
  }

  return allowlist.includes(email.trim().toLowerCase());
}
