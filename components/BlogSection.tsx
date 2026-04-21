import Image from "next/image";
import Link from "next/link";
import PlaceholderImage from "@/components/PlaceholderImage";
import CardGlow from "@/components/CardGlow";
import { getBlogs } from "@/lib/queries";

const CARD_TONES = ["sand", "brand", "sky"] as const;

const LONG_DATE = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric"
});

export default async function BlogSection() {
  const posts = await getBlogs(3);

  if (posts.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
            Yol Hikayeleri
          </p>
          <h2 className="mt-2 text-3xl font-bold text-brand-900 dark:text-brand-50 sm:text-4xl">
            Gittik, gördük — sen de karavanla git
          </h2>
          <p className="mt-3 max-w-xl text-brand-800/80 dark:text-brand-100/80">
            Türkiye&apos;nin dört bir yanındaki favori rotalarımızdan notlar. Karavanla
            yapınca çok daha özgür hissettiren yerleri paylaşıyoruz.
          </p>
        </div>
        <Link
          href="#"
          className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50 dark:border-brand-700 dark:bg-brand-800/60 dark:text-brand-100 dark:hover:bg-brand-800"
        >
          Tüm Yazılar →
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p, idx) => {
          const date = p.created_at ? LONG_DATE.format(new Date(p.created_at)) : "";
          const tone = CARD_TONES[idx % CARD_TONES.length];

          return (
            <article
              key={p.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-brand-100 transition hover:-translate-y-1 hover:shadow-xl dark:bg-brand-800/70 dark:ring-brand-700/40 dark:shadow-card-dark"
            >
              <CardGlow tone={tone} position="tr" size="lg" />
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-100 dark:bg-brand-900">
                {p.image_url ? (
                  <Image
                    src={p.image_url}
                    alt={p.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                    unoptimized
                  />
                ) : (
                  <PlaceholderImage icon="📝" label="Görsel yok" />
                )}
                {p.tag && (
                  <span className="absolute left-3 top-3 rounded-full bg-sand-400 px-3 py-1 text-xs font-bold text-brand-900 shadow">
                    {p.tag}
                  </span>
                )}
              </div>

              <div className="relative flex flex-1 flex-col p-6">
                <div className="flex items-center gap-3 text-xs font-medium text-brand-600 dark:text-brand-300">
                  {p.read_time && <span>{p.read_time} okuma</span>}
                </div>

                <h3 className="mt-2 text-lg font-semibold leading-snug text-brand-900 group-hover:text-brand-700 dark:text-brand-50 dark:group-hover:text-brand-200">
                  {p.title}
                </h3>

                <p className="mt-3 line-clamp-3 text-sm text-brand-800/80 dark:text-brand-100/80">
                  {p.excerpt}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-brand-100 pt-4 text-sm dark:border-brand-700/50">
                  <span className="text-xs text-brand-600 dark:text-brand-300">{date}</span>
                  <Link
                    href="#"
                    className="font-semibold text-brand-700 transition hover:text-brand-900 dark:text-brand-200 dark:hover:text-white"
                  >
                    Devamını oku →
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
