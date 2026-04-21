"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";

const links = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/karavanlar/sg4", label: "Karavan" },
  { href: "/galeri", label: "Galeri" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/sss", label: "S.S.S." }
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100/60 bg-white/80 backdrop-blur-md dark:border-brand-800/60 dark:bg-brand-950/75">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link
          href="/"
          aria-label="Ana sayfa"
          className="flex items-center gap-2 font-bold text-brand-700 dark:text-brand-100"
        >
          <Image
            src="/logo.png"
            alt="Campago"
            width={180}
            height={48}
            priority
            className="h-10 w-auto sm:h-11"
          />
        </Link>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Menüyü aç/kapat"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-brand-200 text-brand-700 dark:border-brand-700 dark:text-brand-100"
          >
            <span className="sr-only">Menü</span>
            <div className="space-y-1">
              <span className="block h-0.5 w-5 bg-current" />
              <span className="block h-0.5 w-5 bg-current" />
              <span className="block h-0.5 w-5 bg-current" />
            </div>
          </button>
        </div>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active =
              l.href === "/"
                ? pathname === "/"
                : pathname === l.href || pathname.startsWith(l.href + "/");
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-brand-600 text-white shadow-card dark:bg-brand-500"
                      : "text-brand-800 hover:bg-brand-50 dark:text-brand-100 dark:hover:bg-brand-800/60"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
          <li className="ml-2 border-l border-brand-100 pl-3 dark:border-brand-700/60">
            <ThemeToggle />
          </li>
        </ul>
      </nav>

      {open && (
        <div className="border-t border-brand-100 bg-white dark:border-brand-800 dark:bg-brand-950 md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 p-4">
            {links.map((l) => {
              const active =
                l.href === "/"
                  ? pathname === "/"
                  : pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={`block rounded-lg px-4 py-3 text-sm font-medium ${
                      active
                        ? "bg-brand-600 text-white dark:bg-brand-500"
                        : "text-brand-800 hover:bg-brand-50 dark:text-brand-100 dark:hover:bg-brand-800/60"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
