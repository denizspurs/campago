import Image from "next/image";
import Link from "next/link";
import { getBlogs, getRoadStoriesSectionEnabled } from "@/lib/queries";
import BlogForm from "./BlogForm";
import DeleteBlogButton from "./DeleteBlogButton";
import RoadStoriesSectionCard from "./RoadStoriesSectionCard";

export const metadata = {
  title: "Blog Yönetimi"
};

export const dynamic = "force-dynamic";

const DATE_FMT = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

export default async function BlogYonetimPage() {
  const [posts, roadStoriesEnabled] = await Promise.all([
    getBlogs(),
    getRoadStoriesSectionEnabled()
  ]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="text-sm text-brand-700 hover:text-brand-900"
          >
            ← Panele dön
          </Link>
          <h1 className="mt-1 text-3xl font-bold text-brand-900 sm:text-4xl">
            Blog Yönetimi
          </h1>
          <p className="mt-2 text-sm text-brand-800/80">
            Yeni yazı ekle, mevcut yazıları listeden sil. Tüm işlemler doğrudan Supabase
            <code className="mx-1 rounded bg-brand-50 px-1.5 py-0.5 text-xs">blogs</code>
            tablosunda çalışır.
          </p>
        </div>
        <span className="self-start rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
          🟢 Canlı Supabase
        </span>
      </div>

      <div className="mt-8">
        <RoadStoriesSectionCard initialEnabled={roadStoriesEnabled} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <BlogForm />
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-900">Mevcut Yazılar</h2>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              {posts.length} yazı
            </span>
          </div>

          {posts.length === 0 ? (
            <div className="grid place-items-center rounded-xl border border-dashed border-brand-200 p-10 text-center text-sm text-brand-700">
              Henüz yazı yok. Soldaki formla ilkini ekle.
            </div>
          ) : (
            <ul className="divide-y divide-brand-100">
              {posts.map((p) => {
                const date = p.created_at ? DATE_FMT.format(new Date(p.created_at)) : "";
                return (
                  <li
                    key={p.id}
                    className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="relative h-20 w-28 flex-none overflow-hidden rounded-lg bg-brand-100 sm:h-24 sm:w-32">
                      {p.image_url && (
                        <Image
                          src={p.image_url}
                          alt={p.title}
                          fill
                          sizes="128px"
                          className="object-cover"
                          unoptimized
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {p.tag && (
                          <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] font-semibold text-sand-700">
                            {p.tag}
                          </span>
                        )}
                        <span className="text-xs text-brand-600">
                          {[p.read_time, date].filter(Boolean).join(" · ")}
                        </span>
                      </div>
                      <h3 className="mt-1 truncate text-sm font-semibold text-brand-900 sm:text-base">
                        {p.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-brand-800/80 sm:text-sm">
                        {p.excerpt}
                      </p>
                    </div>

                    <div className="flex-none">
                      <DeleteBlogButton id={p.id} title={p.title} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
