"use client";

import Image from "next/image";
import { useState } from "react";
import Lightbox from "@/components/Lightbox";

type Props = {
  images: string[];
};

export default function PhotoGalleryGrid({ images }: Props) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`${i + 1}. fotoğrafı büyüt`}
            className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-stone-100 shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-0.5 hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:bg-brand-800 dark:ring-brand-700/50 dark:hover:shadow-card-dark dark:focus-visible:ring-offset-brand-950"
          >
            <Image
              src={src}
              alt={`Galeri ${i + 1}`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
              className="object-cover transition duration-700 group-hover:scale-[1.06]"
              loading={i < 6 ? "eager" : "lazy"}
              priority={i < 3}
              unoptimized
            />

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 transition duration-300 group-hover:opacity-100"
            />

            <span
              aria-hidden="true"
              className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-900 shadow-sm opacity-0 backdrop-blur-sm transition group-hover:opacity-100 dark:bg-brand-900/80 dark:text-brand-100"
            >
              {String(i + 1).padStart(2, "0")}
            </span>

            <span
              aria-hidden="true"
              className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-brand-900 opacity-0 shadow-lg transition duration-300 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:bg-brand-50 dark:text-brand-900"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M15 3h6v6" />
                <path d="M9 21H3v-6" />
                <path d="M21 3l-7 7" />
                <path d="M3 21l7-7" />
              </svg>
            </span>
          </button>
        ))}
      </div>

      {index !== null && (
        <Lightbox
          images={images}
          index={index}
          onClose={() => setIndex(null)}
          onIndexChange={setIndex}
        />
      )}
    </>
  );
}
