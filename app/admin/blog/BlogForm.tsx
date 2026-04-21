"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import PhotoUploader from "@/components/PhotoUploader";
import { createBlog, type BlogFormState } from "./actions";

const initialState: BlogFormState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Ekleniyor…" : "Yazıyı Ekle"}
    </button>
  );
}

export default function BlogForm() {
  const [state, formAction] = useFormState(createBlog, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      setResetKey((k) => k + 1);
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-brand-900">Yeni Blog Yazısı</h2>

      <Field label="Başlık" name="title" required placeholder="Örn. Kapadokya'da üç gün…" />

      <PhotoUploader
        key={`image-${resetKey}`}
        name="image_url"
        folder="blogs"
        label="Kapak Görseli"
        required
        aspect="video"
      />

      <Field
        label="Özet"
        name="excerpt"
        as="textarea"
        rows={2}
        required
        placeholder="Kısa açıklama, kartlarda gösterilir."
      />
      <Field
        label="İçerik"
        name="content"
        as="textarea"
        rows={6}
        required
        placeholder="Yazının tam metnini buraya yaz."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Etiket"
          name="tag"
          placeholder="Rota Önerisi / Sahil / Yayla"
        />
        <Field label="Okuma Süresi" name="read_time" placeholder="5 dk" />
      </div>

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
          onClick={() => setResetKey((k) => k + 1)}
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
