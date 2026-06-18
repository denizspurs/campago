/** WhatsApp / iletişim hattı — ülke kodu dahil, sadece rakam. */
export const DEFAULT_WHATSAPP_NUMBER = "905305841299";

export function getWhatsAppNumber(): string {
  return (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") ||
    DEFAULT_WHATSAPP_NUMBER
  );
}

/** Ekranda gösterim: +90 530 584 12 99 */
export function formatPhoneDisplay(digits = getWhatsAppNumber()): string {
  const local = digits.startsWith("90") ? digits.slice(2) : digits;
  if (local.length !== 10) return `+${digits}`;
  return `+90 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6, 8)} ${local.slice(8)}`;
}

export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${getWhatsAppNumber()}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
