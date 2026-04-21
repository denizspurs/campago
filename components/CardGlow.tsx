type Tone =
  | "brand"
  | "sand"
  | "sky"
  | "rose"
  | "emerald"
  | "amber"
  | "violet";

type Position = "tr" | "tl" | "br" | "bl";
type Size = "sm" | "md" | "lg" | "xl";

type Props = {
  tone?: Tone;
  position?: Position;
  size?: Size;
  className?: string;
};

/**
 * Dekoratif köşe parıltısı. Kart radius'u overflow-hidden ise efekt karta
 * yumuşak giydirilir. Beyaz modda doygun, koyu modda zarif kalacak şekilde
 * iki ayrı gradient stop seti tanımlı.
 */
export default function CardGlow({
  tone = "brand",
  position = "tr",
  size = "lg",
  className = ""
}: Props) {
  const TONES: Record<Tone, string> = {
    brand:
      "from-brand-300/90 via-brand-200/40 to-transparent dark:from-brand-500/40 dark:via-brand-500/10",
    sand: "from-sand-300/95 via-sand-200/45 to-transparent dark:from-sand-500/40 dark:via-sand-500/10",
    sky: "from-sky-300/90 via-sky-200/40 to-transparent dark:from-sky-500/35 dark:via-sky-500/10",
    rose: "from-rose-300/90 via-rose-200/40 to-transparent dark:from-rose-500/30 dark:via-rose-500/10",
    emerald:
      "from-emerald-300/90 via-emerald-200/40 to-transparent dark:from-emerald-500/30 dark:via-emerald-500/10",
    amber:
      "from-amber-300/95 via-amber-200/45 to-transparent dark:from-amber-500/35 dark:via-amber-500/10",
    violet:
      "from-violet-300/90 via-violet-200/40 to-transparent dark:from-violet-500/30 dark:via-violet-500/10"
  };

  const POS: Record<Position, string> = {
    tr: "-right-24 -top-28",
    tl: "-left-24 -top-28",
    br: "-right-24 -bottom-28",
    bl: "-left-24 -bottom-28"
  };

  const SIZE: Record<Size, string> = {
    sm: "h-56 w-56",
    md: "h-72 w-72",
    lg: "h-[22rem] w-[22rem]",
    xl: "h-[28rem] w-[28rem]"
  };

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full bg-gradient-to-br blur-3xl ${POS[position]} ${SIZE[size]} ${TONES[tone]} ${className}`}
    />
  );
}
