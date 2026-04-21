type Props = {
  label?: string;
  icon?: string;
  tone?: "light" | "dark";
  className?: string;
};

/**
 * Galeri/kapak görseli henüz yüklenmemişse kullanılacak şık yer tutucu.
 * Konteynerini doldurmak üzere absolute konumlanır; ebeveyn `relative`
 * olmalı.
 */
export default function PlaceholderImage({
  label = "Görsel yakında",
  icon = "🚐",
  tone = "light",
  className = ""
}: Props) {
  const toneClass =
    tone === "dark"
      ? "bg-gradient-to-br from-brand-800 via-brand-900 to-brand-700 text-sand-200"
      : "bg-gradient-to-br from-brand-100 via-brand-50 to-sand-100 text-brand-700";

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 flex select-none flex-col items-center justify-center gap-2 ${toneClass} ${className}`}
    >
      <span className="text-5xl sm:text-6xl">{icon}</span>
      <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
        {label}
      </span>
    </div>
  );
}
