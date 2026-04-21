"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { createTestimonial, type AdminActionState } from "./actions";

const initialState: AdminActionState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Ekleniyor…" : "Yorum Ekle"}
    </button>
  );
}

export default function TestimonialForm() {
  const [state, formAction] = useFormState(createTestimonial, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [rating, setRating] = useState(5);

  useEffect(() => {
    if (state.status === "success" && formRef.current) {
      formRef.current.reset();
      setRating(5);
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-brand-900">Yeni Müşteri Yorumu</h2>

      <Field label="İsim" name="name" required placeholder="Zeynep & Mert" />
      <Field
        label="Rota (opsiyonel)"
        name="route"
        placeholder="İstanbul → Şile"
      />

      <div>
        <label className="block text-sm font-medium text-brand-900">
          Puan <span className="text-red-600">*</span>
        </label>
        <input type="hidden" name="rating" value={rating} />
        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} yıldız`}
              className={`text-2xl leading-none transition ${
                n <= rating ? "text-sand-500" : "text-brand-200 hover:text-sand-300"
              }`}
            >
              ★
            </button>
          ))}
          <span className="ml-2 text-sm font-semibold text-brand-700">{rating}/5</span>
        </div>
      </div>

      <Field
        label="Yorum"
        name="comment"
        as="textarea"
        rows={5}
        required
        placeholder="Misafirin yorumunu buraya yaz…"
      />

      {state.status === "error" && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {state.message}
        </div>
      )}
      {state.status === "success" && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          {state.message}
        </div>
      )}

      <div className="mt-2 flex items-center gap-3">
        <SubmitButton />
        <button
          type="reset"
          onClick={() => setRating(5)}
          className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
        >
          Temizle
        </button>
      </div>
    </form>
  );
}

type FieldProps = {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
  as?: "input" | "textarea";
  rows?: number;
};

function Field({
  label,
  name,
  placeholder,
  required,
  type = "text",
  as = "input",
  rows = 3
}: FieldProps) {
  const base =
    "mt-1.5 w-full rounded-lg border border-brand-200 bg-white px-3 py-2.5 text-sm text-brand-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200";

  return (
    <label className="block text-sm font-medium text-brand-900">
      <span>
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </span>
      {as === "textarea" ? (
        <textarea
          name={name}
          placeholder={placeholder}
          required={required}
          rows={rows}
          className={base + " resize-y"}
        />
      ) : (
        <input
          name={name}
          type={type}
          placeholder={placeholder}
          required={required}
          className={base}
        />
      )}
    </label>
  );
}
