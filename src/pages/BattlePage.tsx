
import {
  ArrowLeft,
  MousePointerClick,
} from 'lucide-react';

import ProgressBar from '../components/ProgressBar';
import BattleCard from '../features/tournament/components/BattleCard';

import type {
  Match,
  Round,
} from '../features/tournament/types/tournament.types';

import {
  getRoundLabel,
} from '../features/tournament/utils/tournament.utils';

interface BattlePageProps {
  match: Match;
  round: Round;
  progress: number;
  totalMatches: number;
  completedMatches: number;
  onSelectWinner: (optionId: string) => void;
  onBack: () => void;
}

function BattlePage({
  match,
  round,
  progress,
  totalMatches,
  completedMatches,
  onSelectWinner,
  onBack,
}: BattlePageProps) {
  const totalRounds = Math.ceil(
    Math.log2(totalMatches + 1)
  );

  const roundLabel = getRoundLabel(
    round.number,
    totalRounds
  );

  return (
    <main
      className="
        mx-auto flex w-full min-w-0
        max-w-3xl flex-col gap-4
        px-3 py-4
        sm:gap-6 sm:px-6 sm:py-8
        md:max-w-4xl
        [@media(max-height:700px)]:gap-3
        [@media(max-height:700px)]:py-2
      "
    >
      {/* Navigation */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm font-semibold text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft
            size={18}
            className="shrink-0"
            aria-hidden="true"
          />

          Geri dön
        </button>

        <span className="rounded-lg border-2 border-primary bg-soft-purple px-2.5 py-1.5 text-xs font-bold text-primary sm:px-3 sm:text-sm">
          {roundLabel}
        </span>
      </div>

      {/* Progress */}
      <ProgressBar
        value={progress}
        label={`Karşılaşma ${completedMatches + 1} / ${totalMatches}`}
      />

      {/* Title */}
      <div className="py-1 text-center sm:py-4 [@media(max-height:700px)]:py-0">
        <h1 className="text-[clamp(1.375rem,5.5vw,2.5rem)] leading-tight tracking-tight">
          Hangisini seçersin?
        </h1>

        <p className="mt-1 text-sm text-muted sm:mt-2 sm:text-base">
          Favorini üst tura taşı!
        </p>
      </div>

      {/* Match */}
      <div
        key={match.id}
        className="
          grid w-full min-w-0
          grid-cols-1 items-center gap-3
          sm:gap-5
          md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]
          [@media(orientation:landscape)_and_(min-width:600px)]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]
        "
      >
        <BattleCard
          option={match.optionA}
          position="A"
          onSelect={onSelectWinner}
        />

        <div
          className="
            flex size-9 items-center
            justify-center justify-self-center
            rounded-full border-2 border-dark
            bg-yellow font-heading text-sm
            font-bold shadow-brutal-sm
            sm:size-12 sm:text-base
          "
          aria-hidden="true"
        >
          VS
        </div>

        <BattleCard
          option={match.optionB}
          position="B"
          onSelect={onSelectWinner}
        />
      </div>

      {/* Hint */}
      <div className="mt-1 flex items-center justify-center gap-2 text-center text-xs text-muted sm:mt-3 sm:text-sm">
        <MousePointerClick
          size={16}
          className="shrink-0"
          aria-hidden="true"
        />

        <p className="min-w-0 wrap-anywhere">
          Seçimin bir sonraki karşılaşmayı başlatır.
        </p>
      </div>
    </main>
  );
}

export default BattlePage;
