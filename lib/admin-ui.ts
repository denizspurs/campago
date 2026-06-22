/** Admin paneli için ortak Tailwind sınıfları (dark mode dahil). */
export const adminUi = {
  eyebrow: "text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300",
  pageTitle: "mt-1 text-3xl font-bold text-brand-900 dark:text-white sm:text-4xl",
  pageSubtitle: "mt-2 text-sm text-brand-800/80 dark:text-brand-200",
  backLink:
    "text-sm text-brand-700 hover:text-brand-900 dark:text-brand-200 dark:hover:text-white",
  card: "rounded-2xl border border-brand-100 bg-white p-6 shadow-sm dark:border-brand-700/40 dark:bg-brand-900 dark:shadow-card-dark",
  cardSm:
    "rounded-2xl border border-brand-100 bg-white p-5 shadow-sm dark:border-brand-700/40 dark:bg-brand-900",
  heading: "text-lg font-semibold text-brand-900 dark:text-white",
  body: "text-sm text-brand-700 dark:text-brand-200",
  bodyMuted: "text-xs text-brand-600 dark:text-brand-300",
  statLabel: "text-xs font-medium uppercase tracking-wider text-brand-600 dark:text-brand-300",
  statValue: "mt-2 text-2xl font-bold text-brand-900 dark:text-white",
  badge:
    "rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-800 dark:text-brand-100",
  btnPrimary:
    "rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700",
  btnOutline:
    "rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50 dark:border-brand-700 dark:bg-brand-800 dark:text-brand-100 dark:hover:bg-brand-700",
  emptyState:
    "grid place-items-center rounded-xl border border-dashed border-brand-200 p-8 text-sm text-brand-700 dark:border-brand-700 dark:text-brand-200",
  divide: "divide-brand-100 dark:divide-brand-700",
  label: "block text-sm font-medium text-brand-900 dark:text-brand-100",
  input:
    "mt-1.5 w-full rounded-lg border border-brand-200 bg-white px-3 py-2.5 text-sm text-brand-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-brand-700 dark:bg-brand-900/60 dark:text-white dark:focus:border-brand-400 dark:focus:ring-brand-700",
  formCard:
    "flex flex-col gap-4 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm dark:border-brand-700/40 dark:bg-brand-900"
} as const;
