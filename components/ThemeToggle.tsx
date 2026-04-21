"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

/**
 * Temayı light/dark arasında manuel değiştirir, tercihi localStorage'a
 * yazar. ThemeScript ilk yüklemede tercihi zaten html'e uygulamış olur,
 * bu bileşen yalnızca sonraki değişiklikleri yönetir.
 */
export default function ThemeToggle({
  className = ""
}: {
  className?: string;
}) {
  // null = henüz hydrate olmadı. Bu sayede SSR ile çakışmayız.
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    if (next === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* localStorage devre dışıysa sessizce yut */
    }
    setTheme(next);
  }

  // SSR/hydrate öncesi nötr bir placeholder — layout kayması olmasın diye
  // aynı boyutta.
  if (theme === null) {
    return (
      <span
        aria-hidden="true"
        className={`inline-block h-9 w-9 rounded-full border border-brand-200 bg-white/60 dark:border-brand-700 dark:bg-brand-800/60 ${className}`}
      />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Açık tema" : "Koyu tema"}
      title={isDark ? "Açık temaya geç" : "Koyu temaya geç"}
      className={`group relative inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-brand-200 bg-white text-brand-700 shadow-sm transition hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:border-brand-700 dark:bg-brand-800 dark:text-brand-100 dark:hover:bg-brand-700 dark:focus-visible:ring-offset-brand-950 ${className}`}
    >
      {/* Güneş */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`absolute h-[18px] w-[18px] transition-all duration-300 ${
          isDark
            ? "scale-0 -rotate-90 opacity-0"
            : "scale-100 rotate-0 opacity-100"
        }`}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
      {/* Ay */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`absolute h-[18px] w-[18px] transition-all duration-300 ${
          isDark
            ? "scale-100 rotate-0 opacity-100"
            : "scale-0 rotate-90 opacity-0"
        }`}
        aria-hidden="true"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}
