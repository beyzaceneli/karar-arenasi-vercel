
import { Swords, Zap, Smile, Trophy } from 'lucide-react';

const highlights = [
  { icon: Zap, label: 'Hızlı' },
  { icon: Smile, label: 'Eğlenceli' },
  { icon: Trophy, label: 'Tek kazanan' },
];

function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="flex w-full min-w-0 flex-col items-center gap-4 py-6 text-center sm:gap-5 sm:py-10 lg:py-12"
    >
      <div className="flex size-16 shrink-0 -rotate-6 items-center justify-center rounded-2xl border-2 border-dark bg-yellow shadow-brutal-md sm:size-20">
        <Swords
          className="size-8 sm:size-10"
          aria-hidden="true"
        />
      </div>

      <h1
        id="hero-title"
        className="w-full text-[clamp(1.5rem,6vw,3rem)] leading-tight tracking-tight"
      >
        Kararsız mısın?

        <span className="mt-1 block text-primary">
          Bırak seçeneklerin yarışsın!
        </span>
      </h1>

      <p className="w-full max-w-md text-sm leading-relaxed text-muted sm:text-lg">
        Seçeneklerini ekle, eşleştir ve kazananı belirle.
      </p>

      <ul className="flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:gap-x-5">
        {highlights.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="flex items-center gap-1.5 text-xs font-semibold text-muted sm:text-sm"
          >
            <Icon
              size={16}
              className="shrink-0 text-primary"
              aria-hidden="true"
            />

            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Hero;
