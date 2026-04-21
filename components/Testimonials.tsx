import { getTestimonials } from "@/lib/queries";
import type { Testimonial } from "@/lib/types";

const AVATAR_COLORS = [
  "bg-brand-500",
  "bg-brand-600",
  "bg-brand-700",
  "bg-sand-500",
  "bg-sand-600"
];

function hashIndex(input: string, size: number) {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % size;
}

function Stars({ count }: { count: number }) {
  const safe = Math.max(0, Math.min(5, count ?? 0));
  return (
    <div className="flex gap-0.5 text-sand-500" aria-label={`${safe} yıldız`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} aria-hidden="true">
          {i < safe ? "★" : "☆"}
        </span>
      ))}
    </div>
  );
}

function Card({ t }: { t: Testimonial }) {
  const initials = t.name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
  const color = AVATAR_COLORS[hashIndex(t.name, AVATAR_COLORS.length)];

  return (
    <article
      className="testimonial-glow flex h-[280px] w-[340px] shrink-0 flex-col justify-between rounded-2xl border border-brand-100 bg-white p-6 transition-shadow duration-500 dark:border-brand-700/40 dark:bg-brand-800/80 sm:w-[380px]"
    >
      <div>
        <div className="flex items-center justify-between">
          <Stars count={t.rating} />
          <span
            className="text-3xl leading-none text-brand-200 dark:text-brand-600"
            aria-hidden="true"
          >
            &ldquo;
          </span>
        </div>
        <p className="line-clamp-5 mt-3 text-sm leading-relaxed text-brand-800/90 dark:text-brand-100/90">
          {t.comment}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-brand-100 pt-4 dark:border-brand-700/50">
        <div
          className={`grid h-11 w-11 place-items-center rounded-full text-sm font-bold text-white ${color}`}
          aria-hidden="true"
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-brand-900 dark:text-brand-50">
            {t.name}
          </p>
          {t.route && (
            <p className="truncate text-xs text-brand-600 dark:text-brand-300">
              {t.route}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default async function Testimonials() {
  const items = await getTestimonials();

  if (items.length === 0) return null;

  const loop =
    items.length < 4 ? [...items, ...items, ...items] : [...items, ...items];

  return (
    <section className="overflow-hidden bg-white py-16 dark:bg-brand-900 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col items-center text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
            Müşteri Yorumları
          </p>
          <h2 className="mt-2 text-3xl font-bold text-brand-900 dark:text-brand-50 sm:text-4xl">
            Yolculuğa çıkanlar ne diyor?
          </h2>
          <p className="mt-3 max-w-2xl text-brand-800/80 dark:text-brand-100/80">
            Binlerce kilometre, yüzlerce mutlu misafir. İşte karavanımızla yola
            çıkanların kendi sözleriyle hikayeleri.
          </p>
        </div>
      </div>

      <div className="marquee-mask relative">
        <div
          className="marquee-track flex gap-5 py-4 sm:gap-6"
          role="list"
          aria-label="Müşteri yorumları"
        >
          {loop.map((t, i) => (
            <div key={`${t.id}-${i}`} role="listitem">
              <Card t={t} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
