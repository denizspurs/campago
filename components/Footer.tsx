import Image from "next/image";
import Link from "next/link";
import { formatPhoneDisplay, getWhatsAppUrl } from "@/lib/contact";

export default function Footer() {
  const phone = formatPhoneDisplay();
  const whatsappUrl = getWhatsAppUrl("Merhaba, Campago hakkında bilgi almak istiyorum.");
  return (
    <footer className="mt-16 border-t border-brand-100 bg-brand-900 text-brand-50 dark:border-brand-800 dark:bg-brand-950">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Link
            href="/"
            aria-label="Ana sayfa"
            className="inline-flex items-center rounded-xl bg-white/95 px-4 py-2.5 shadow-card ring-1 ring-white/10"
          >
            <Image
              src="/logo.png"
              alt="Campago"
              width={200}
              height={52}
              className="h-10 w-auto"
            />
          </Link>
          <p className="mt-4 text-sm text-brand-100/80">
            Türkiye&apos;nin dört bir yanında, özgürlüğünüzü tekerlekler üzerinde yaşayın.
            Premium karavanlarımızla unutulmaz rotalar sizi bekliyor.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-200">
            Keşfet
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/" className="hover:text-white">Ana Sayfa</Link></li>
            <li><Link href="/galeri" className="hover:text-white">Galeri</Link></li>
            <li><Link href="/hakkimizda" className="hover:text-white">Hakkımızda</Link></li>
            <li><Link href="/sss" className="hover:text-white">Sıkça Sorulan Sorular</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-200">
            İletişim
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-brand-100/90">
            <li>📍 İstanbul, Türkiye, Başakşehir</li>
            <li>
              <a href={whatsappUrl} className="hover:text-white" target="_blank" rel="noopener noreferrer">
                📞 {phone}
              </a>
            </li>
            <li>✉️ iletisim@campago.net.tr</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-800 py-4 text-center text-xs text-brand-200">
        © {new Date().getFullYear()} Campago. Tüm hakları saklıdır.
      </div>
    </footer>
  );
}
