import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import TabTitleEffect from "@/components/TabTitleEffect";
import ThemeScript from "@/components/ThemeScript";
import { getFaviconUrl, mimeFromUrl } from "@/lib/assets";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"]
});

export async function generateMetadata(): Promise<Metadata> {
  const faviconUrl = await getFaviconUrl();
  const iconHref = faviconUrl ?? "/logo.png";
  const iconType = faviconUrl ? mimeFromUrl(faviconUrl) : "image/png";

  return {
    title: {
      default: "⚡ Campago",
      template: "%s · Campago"
    },
    description:
      "Türkiye'nin her yerinde premium karavan kiralama. Aileler, çiftler ve maceraperestler için tam donanımlı karavanlar.",
    icons: {
      icon: iconType ? [{ url: iconHref, type: iconType }] : [{ url: iconHref }],
      shortcut: iconHref,
      apple: iconHref
    }
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2d5241" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1814" }
  ],
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" suppressHydrationWarning className={jakarta.variable}>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-screen flex-col bg-brand-50/40 font-sans text-brand-900 antialiased dark:bg-brand-950 dark:text-brand-50">
        <TabTitleEffect />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
