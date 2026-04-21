"use client";

import { useState, useTransition } from "react";
import { deleteTestimonial } from "./actions";

export default function DeleteTestimonialButton({
  id,
  name
}: {
  id: string;
  name: string;
}) {
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function handleDelete() {
    setError(null);
    start(async () => {
      const res = await deleteTestimonial(id);
      if (res.status === "error") {
        setError(res.message);
      } else {
        setConfirm(false);
      }
    });
  }

  if (confirm) {
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDelete}
            disabled={pending}
            className="rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {pending ? "Siliniyor…" : "Evet, sil"}
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirm(false);
              setError(null);
            }}
            disabled={pending}
            className="rounded-full border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
          >
            Vazgeç
          </button>
        </div>
        {error && (
          <span className="max-w-[220px] text-right text-xs text-red-600">{error}</span>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirm(true)}
      aria-label={`${name} yorumunu sil`}
      className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
    >
      🗑 Sil
    </button>
  );
}
