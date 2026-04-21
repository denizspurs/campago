import Image from "next/image";
import CardGlow from "@/components/CardGlow";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const photo = (name: string) =>
  SUPABASE_URL
    ? `${SUPABASE_URL}/storage/v1/object/public/photos/${name}`
    : "";

type Card = {
  eyebrow: string;
  title: string;
  body: string;
  image: string;
  alt: string;
  /**
   * "left" → resim solda, metin sağda
   * "right" → resim sağda, metin solda
   */
  imageSide: "left" | "right";
  tone: "brand" | "sand" | "sky" | "rose" | "emerald";
};

type CardTone = Card["tone"];

const CARDS: Card[] = [
  {
    eyebrow: "Gastronomi",
    title: "Mutfak Alanı",
    body: "Mutfak alanı, sizi her sabah yeni lezzetler keşfetmeye davet ediyor. Üç gözlü ocak, taze sebzeler ve baharatlarla dolup taşan bir gastronomi cenneti yaratırken, fırın ve geniş lavabo ile donatılmış bu alanda, hayal gücünüzü serbest bırakın. 138 litrelik buzdolabı, serinletici içeceklerinizi ve taze malzemelerinizi her zaman elinizin altında tutarak, yolculuklarınızda konforu doruklara taşıyor.",
    image: photo("10.jpeg"),
    alt: "SG4 Karavan mutfak alanı",
    imageSide: "left",
    tone: "sand"
  },
  {
    eyebrow: "Sohbetin Merkezi",
    title: "Ön Oturma Alanı",
    body: "Ön oturma alanı, dostlarınızla paylaşacağınız keyifli anların merkezi haline geliyor. Dört kişilik geniş oturma düzeni, 360 derece dönebilme özelliğine sahip ön şoför koltuklarıyla birleşerek, yolculuklarınızı hem konforlu hem de eğlenceli hale getiriyor. Asansörlü masa sistemi, anlık sohbetlerinize ve oyun gecelerinize eşlik ederken, masayı kolayca indirip tek kişilik yatak alanına dönüştürerek esneklik sağlıyor.",
    image: photo("5.jpeg"),
    alt: "SG4 Karavan ön oturma alanı",
    imageSide: "right",
    tone: "brand"
  },
  {
    eyebrow: "Dinlenme",
    title: "Yatak Alanı",
    body: "Arka yatak bölümü, huzur ve konfor arayanlar için tasarlandı. Akıllıca yerleştirilmiş saklama alanlarıyla dolu bu alan, dinlendirici bir uyku için sizi bekliyor. Bu kısma yerleştirilmiş projeksiyon cihazı sayesinde akşamları film izleyebilir, sevdiklerinizle keyifli anlar geçirebilirsiniz. Üç parçalı yatak sistemi, yatağı kaldırarak geniş bagaj hacmine erişmenizi sağlarken, yanınıza almak istediğiniz her şeyi rahatlıkla yerleştirmenize olanak tanıyor.",
    image: photo("40.jpeg"),
    alt: "SG4 Karavan yatak alanı",
    imageSide: "left",
    tone: "sky"
  },
  {
    eyebrow: "Konfor",
    title: "Banyo Bölümü",
    body: "Banyo kısmı, modern yaşamın gereksinimlerini karşılayacak şekilde tasarlandı. Tamamen su geçirmez yapısıyla güvenli bir alan sunan bu banyo, döner başlıklı klozetiyle kullanım kolaylığı sağlıyor. Pratik saklama alanları, ihtiyacınız olan her şeyi elinizin altında bulundurmanızı sağlıyor, böylece her anınızda konforu hissediyorsunuz.",
    image: photo("14.jpeg"),
    alt: "SG4 Karavan banyo bölümü",
    imageSide: "right",
    tone: "emerald"
  },
  {
    eyebrow: "Bir Yaşam Tarzı",
    title: "Campago",
    body: "SG4 Karavan ile hayatınıza yeni bir soluk getirin. Kendinizi doğanın kollarında, keşif dolu yollarda ve sıcak anların içinde bulacağınız bir yaşam tarzına adım atın. Bu karavan, sizlere sadece bir ulaşım aracı değil, aynı zamanda hayatın sunduğu tüm güzellikleri keşfetmeniz için bir kapı aralıyor. Hayalinizdeki macerayı gerçeğe dönüştürmek için şimdi harekete geçin!",
    image: photo("35.jpeg"),
    alt: "Campago SG4 Karavan hayat tarzı",
    imageSide: "left",
    tone: "rose"
  }
];

const TONE_MAP: Record<CardTone, { dot: string; eyebrow: string }> = {
  brand: {
    dot: "bg-brand-500",
    eyebrow: "text-brand-700 dark:text-brand-200"
  },
  sand: {
    dot: "bg-sand-500",
    eyebrow: "text-sand-800 dark:text-sand-200"
  },
  sky: {
    dot: "bg-sky-500",
    eyebrow: "text-sky-700 dark:text-sky-200"
  },
  rose: {
    dot: "bg-rose-500",
    eyebrow: "text-rose-700 dark:text-rose-200"
  },
  emerald: {
    dot: "bg-emerald-500",
    eyebrow: "text-emerald-700 dark:text-emerald-200"
  }
};

export default function ExperienceSection() {
  return (
    <section className="relative mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="mb-8 flex flex-col items-start gap-3 sm:mb-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-700 backdrop-blur dark:border-brand-700/50 dark:bg-brand-900/50 dark:text-brand-200">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-sand-500" />
          Detaylı tanıtım
        </span>
        <h2 className="font-display text-2xl font-bold tracking-tight text-brand-900 dark:text-brand-50 sm:text-3xl md:text-4xl">
          Her köşesinde bir hikâye
        </h2>
        <p className="max-w-2xl text-sm text-stone-600 dark:text-brand-100/80">
          SG4 Karavan&apos;ın her bölümü, yolculuğunuzu tamamlayacak farklı bir
          deneyim sunmak için tasarlandı.
        </p>
      </div>

      <div className="flex flex-col gap-8 sm:gap-10 lg:gap-14">
        {CARDS.map((card, i) => (
          <ExperienceCard key={card.title} card={card} index={i} />
        ))}
      </div>
    </section>
  );
}

function ExperienceCard({ card, index }: { card: Card; index: number }) {
  const tone = TONE_MAP[card.tone];
  const isImageLeft = card.imageSide === "left";

  return (
    <article
      className={`group relative overflow-hidden rounded-[28px] border border-stone-200/70 bg-white/80 shadow-card backdrop-blur transition hover:-translate-y-0.5 hover:shadow-[0_40px_80px_-40px_rgba(15,23,42,0.25)] dark:border-brand-700/40 dark:bg-brand-900/60 dark:shadow-card-dark sm:rounded-[36px]`}
    >
      <CardGlow tone={card.tone} position="tr" size="xl" />
      <CardGlow tone={card.tone} position="bl" size="md" className="opacity-70" />

      <div
        className={`grid grid-cols-1 gap-0 lg:grid-cols-2 ${
          isImageLeft ? "" : "lg:[&>div:first-child]:order-2"
        }`}
      >
        {/* Resim bloğu */}
        <div className="relative aspect-[3/2] w-full overflow-hidden bg-stone-200 dark:bg-brand-800 sm:aspect-[16/9] lg:aspect-auto lg:min-h-[400px]">
          {card.image ? (
            <Image
              src={card.image}
              alt={card.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition duration-700 group-hover:scale-[1.03]"
              unoptimized
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-stone-400">
              Görsel yok
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-transparent"
          />
          <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-800 backdrop-blur dark:bg-brand-900/80 dark:text-brand-100">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        {/* Metin bloğu */}
        <div className="relative flex flex-col justify-center gap-4 p-6 sm:p-8 lg:p-10">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${tone.dot}`} />
            <p
              className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${tone.eyebrow}`}
            >
              {card.eyebrow}
            </p>
          </div>

          <h3 className="font-display text-2xl font-bold leading-tight tracking-tight text-brand-900 dark:text-brand-50 sm:text-3xl md:text-[2.25rem]">
            {card.title}
          </h3>

          <p className="text-sm leading-[1.7] text-stone-700 dark:text-brand-100/85 sm:text-[15px]">
            {card.body}
          </p>

          <div className="pt-2">
            <span
              aria-hidden="true"
              className="inline-block h-[3px] w-16 rounded-full bg-gradient-to-r from-brand-500 to-sand-500 dark:from-brand-300 dark:to-sand-300"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
