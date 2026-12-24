
import { Swords, Sparkles } from 'lucide-react';

function Header() {
  return (
    <header className="w-full border-b-2 border-dark bg-background">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-dark bg-primary shadow-brutal-sm sm:size-11">
            <Swords
              className="size-5 text-white sm:size-6"
              aria-hidden="true"
            />
          </div>

          <span className="whitespace-nowrap font-heading text-[clamp(0.875rem,5.5vw,1.5rem)] font-bold tracking-tight">
            karar<span className="text-primary">arenası.</span>
          </span>
        </div>

        <Sparkles
          className="hidden size-5 shrink-0 text-primary min-[360px]:block sm:size-6"
          aria-hidden="true"
        />

      </div>
    </header>
  );
}

export default Header;
