
import type {
  TournamentOption,
  Match,
  Round,
} from '../types/tournament.types';

import {
  MIN_OPTIONS,
  MAX_OPTIONS,
} from '../constants';

// Shuffle options using Fisher-Yates
export function shuffleOptions(
  options: TournamentOption[]
): TournamentOption[] {
  const shuffled = [...options];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
}

// Calculate the next power of two
export function getBracketSize(count: number): number {
  return 2 ** Math.ceil(Math.log2(count));
}

// Create a tournament round
export function createRound(
  options: TournamentOption[],
  roundNumber: number
): Round {
  if (
    options.length < MIN_OPTIONS ||
    options.length > MAX_OPTIONS
  ) {
    throw new Error('Geçersiz seçenek sayısı.');
  }

  const bracketSize = getBracketSize(options.length);
  const byeCount = bracketSize - options.length;

  const byes = options.slice(0, byeCount);
  const remainingOptions = options.slice(byeCount);

  const matches: Match[] = [];

  for (let i = 0; i < remainingOptions.length; i += 2) {
    matches.push({
      id: crypto.randomUUID(),
      optionA: remainingOptions[i],
      optionB: remainingOptions[i + 1],
      winner: null,
    });
  }

  return {
    number: roundNumber,
    matches,
    byes,
  };
}

// Create the first round
export function createInitialRound(
  options: TournamentOption[]
): Round {
  const shuffled = shuffleOptions(options);

  return createRound(shuffled, 1);
}

// Check if all matches are completed
export function isRoundCompleted(round: Round): boolean {
  return round.matches.every(
    (match) => match.winner !== null
  );
}

// Get all options advancing to the next round
export function getRoundWinners(
  round: Round
): TournamentOption[] {
  if (!isRoundCompleted(round)) {
    throw new Error('Tur henüz tamamlanmadı.');
  }

  const winners = round.matches
    .map((match) => match.winner)
    .filter(
      (winner): winner is TournamentOption =>
        winner !== null
    );

  return [...round.byes, ...winners];
}

export function getRoundLabel(
  roundNumber: number,
  totalRounds: number
): string {
  const remainingRounds =
    totalRounds - roundNumber;

  switch (remainingRounds) {
    case 0:
      return 'Final';
    case 1:
      return 'Yarı Final';
    case 2:
      return 'Çeyrek Final';
    default:
      return `${roundNumber}. Tur`;
  }
}
