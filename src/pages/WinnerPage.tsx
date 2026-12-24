
import { useEffect, useRef, useState } from 'react';

import {
  Trophy,
  RotateCcw,
  Share2,
  List,
  Swords,
  Check,
} from 'lucide-react';

import Button from '../components/Button';

import type {
  TournamentOption,
} from '../features/tournament/types/tournament.types';

import {
  celebrateWinner,
} from '../features/tournament/utils/confetti.utils';

import {
  shareWinner,
} from '../features/tournament/utils/share.utils';

interface WinnerPageProps {
  winner: TournamentOption;
  totalMatches: number;
  onRestart: () => void;
}

function WinnerPage({
  winner,
  totalMatches,
  onRestart,
}: WinnerPageProps) {
  const [shareMessage, setShareMessage] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const hasCelebrated = useRef(false);

  const totalOptions = totalMatches + 1;

  const stats = [
    {
      icon: List,
      value: totalOptions,
      label: 'Seçenek',
    },
    {
      icon: Swords,
      value: totalMatches,
      label: 'Karşılaşma',
    },
    {
      icon: Trophy,
      value: 1,
      label: 'Kazanan',
    },
  ];

  useEffect(() => {
    if (hasCelebrated.current) return;

    hasCelebrated.current = true;
    celebrateWinner();
  }, []);

  const handleShare = async () => {
    if (isSharing) return;

    setIsSharing(true);
    setShareMessage('');
    setIsCopied(false);

    try {
      const result = await shareWinner(
        winner,
        totalOptions
      );

      if (result === 'copied') {
        setIsCopied(true);
        setShareMessage('Sonuç panoya kopyalandı!');
      }

      if (result === 'shared') {
        setShareMessage('Sonuç paylaşıldı!');
      }

      if (result === 'failed') {
        setShareMessage(
          'Sonuç paylaşılamadı. Tekrar deneyebilirsin.'
        );
      }
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <main
      className="
        mx-auto grid w-full min-w-0
        max-w-2xl grid-cols-1
        items-center gap-5 px-3 py-6
        sm:gap-8 sm:px-6 sm:py-10
        md:max-w-4xl md:grid-cols-2
        [@media(orientation:landscape)_and_(min-width:600px)]:max-w-4xl
        [@media(orientation:landscape)_and_(min-width:600px)]:grid-cols-2
        [@media(max-height:700px)]:gap-4
        [@media(max-height:700px)]:py-4
      "
    >
      {/* Celebration and winner */}
      <div className="flex w-full min-w-0 flex-col gap-5 sm:gap-7">

        {/* Celebration */}
        <div className="flex min-w-0 flex-col items-center gap-3 text-center sm:gap-5">
          <div
            className="
              flex size-20 shrink-0 -rotate-6
              items-center justify-center
              rounded-2xl border-2 border-dark
              bg-yellow shadow-brutal-md
              sm:size-24 sm:rounded-3xl
              sm:shadow-brutal-lg
              [@media(max-height:700px)]:size-14
            "
          >
            <Trophy
              className="size-10 sm:size-12 [@media(max-height:700px)]:size-7"
              aria-hidden="true"
            />
          </div>

          <div className="w-full min-w-0">
            <h1 className="text-[clamp(1.75rem,7vw,3rem)] leading-tight tracking-tight">
              Ve kazanan...
            </h1>

            <p className="mt-1 text-sm text-muted sm:mt-2 sm:text-lg">
              Kararsızlığa son! 🎉
            </p>
          </div>
        </div>

        {/* Winner card */}
        <section
          aria-label="Turnuva kazananı"
          className="
            w-full min-w-0 rounded-2xl
            border-2 border-dark bg-yellow
            px-4 py-6 text-center
            shadow-brutal-md
            sm:rounded-3xl sm:px-6 sm:py-10
            sm:shadow-brutal-lg
            [@media(max-height:700px)]:py-4
          "
        >
          <p className="mb-2 text-[10px] font-extrabold tracking-widest text-dark/70 sm:mb-3 sm:text-xs">
            ARENA ŞAMPİYONU
          </p>

          <h2 className="min-w-0 wrap-anywhere text-[clamp(1.5rem,6vw,3rem)] leading-tight">
            {winner.label}
          </h2>
        </section>
      </div>

      {/* Statistics and actions */}
      <div className="flex w-full min-w-0 flex-col gap-5 sm:gap-6">

        {/* Tournament statistics */}
        <div
          className="
            grid w-full min-w-0 grid-cols-3
            gap-2 sm:gap-3
            md:grid-cols-1
            [@media(orientation:landscape)_and_(min-width:600px)]:grid-cols-1
          "
        >
          {stats.map(({ icon: Icon, value, label }) => (
            <div
              key={label}
              className="
                flex min-w-0 flex-col
                items-center justify-center gap-1
                rounded-xl border-2 border-dark
                bg-surface px-1 py-3 text-center
                shadow-brutal-sm
                sm:gap-2 sm:px-3 sm:py-4
                md:flex-row md:justify-start
                [@media(orientation:landscape)_and_(min-width:600px)]:flex-row
                [@media(orientation:landscape)_and_(min-width:600px)]:justify-start
                [@media(max-height:700px)]:py-2
              "
            >
              <Icon
                className="size-5 shrink-0 text-primary sm:size-6"
                aria-hidden="true"
              />

              <span className="font-heading text-xl font-bold tabular-nums sm:text-2xl">
                {value}
              </span>

              <span className="min-w-0 wrap-anywhere text-[11px] font-semibold text-muted sm:text-sm">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex w-full min-w-0 flex-col gap-3 sm:gap-4">
          <Button
            size="lg"
            fullWidth
            disabled={isSharing}
            onClick={onRestart}
          >
            <RotateCcw
              size={22}
              aria-hidden="true"
            />

            Yeni Turnuva
          </Button>

          <Button
            variant="outline"
            size="lg"
            fullWidth
            disabled={isSharing}
            onClick={handleShare}
          >
            {isCopied ? (
              <Check
                size={20}
                aria-hidden="true"
              />
            ) : (
              <Share2
                size={20}
                aria-hidden="true"
              />
            )}

            {isSharing
              ? 'Paylaşılıyor...'
              : isCopied
                ? 'Sonuç Kopyalandı'
                : 'Sonucu Paylaş'}
          </Button>

          <p
            role="status"
            className="min-h-5 wrap-anywhere text-center text-xs font-semibold text-muted sm:text-sm"
          >
            {shareMessage}
          </p>
        </div>
      </div>
    </main>
  );
}

export default WinnerPage;
