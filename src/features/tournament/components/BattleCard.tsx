
import { ChevronRight } from 'lucide-react';
import type {
  TournamentOption,
} from '../types/tournament.types';

interface BattleCardProps {
  option: TournamentOption;
  position: 'A' | 'B';
  onSelect: (optionId: string) => void;
}

const positionStyles = {
  A: 'bg-soft-pink hover:bg-pink active:bg-pink',
  B: 'bg-soft-mint hover:bg-mint active:bg-mint',
};

function BattleCard({
  option,
  position,
  onSelect,
}: BattleCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(option.id)}
      aria-label={`${option.label} seçeneğini seç`}
      className={`
        group relative flex w-full min-w-0
        min-h-28 flex-col items-center
        justify-center gap-2
        rounded-2xl border-2 border-dark
        px-4 py-5 text-center
        shadow-brutal-md
        touch-manipulation
        transition-all duration-200
        motion-reduce:transition-none
        motion-safe:hover:-translate-y-1
        active:translate-x-1
        active:translate-y-1
        active:shadow-none
        sm:min-h-40 sm:gap-3
        sm:px-6 sm:py-8
        md:min-h-52
        sm:shadow-brutal-lg
        [@media(max-height:700px)]:min-h-24
        [@media(max-height:700px)]:py-3
        ${positionStyles[position]}
      `}
    >
      <span className="text-[10px] font-bold tracking-widest text-muted sm:text-xs">
        {position} SEÇENEĞİ
      </span>

      <span className="w-full min-w-0 wrap-anywhere font-heading text-[clamp(1.125rem,5vw,2rem)] font-bold leading-snug">
        {option.label}
      </span>

      <ChevronRight
        size={18}
        className="absolute right-2 top-2 text-dark/40 sm:right-3 sm:top-3"
        aria-hidden="true"
      />
    </button>
  );
}

export default BattleCard;
