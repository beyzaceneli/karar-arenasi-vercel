
import type {
  TournamentOption,
} from '../types/tournament.types';

export type ShareResult =
  | 'shared'
  | 'copied'
  | 'cancelled'
  | 'failed';

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'AbortError'
  );
}

export async function shareWinner(
  winner: TournamentOption,
  totalOptions: number
): Promise<ShareResult> {
  const title = 'Karar Arenası';

  const text = [
    '⚔️ Karar Arenası',
    '',
    `${totalOptions} seçenek yarıştı!`,
    `🏆 Kazanan: ${winner.label}`,
    '',
    'Kararsızlığa son!',
  ].join('\n');

  const url = window.location.origin;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title,
        text,
        url,
      });

      return 'shared';
    } catch (error) {
      if (isAbortError(error)) {
        return 'cancelled';
      }
    }
  }

  try {
    await navigator.clipboard.writeText(
      `${text}\n\n${url}`
    );

    return 'copied';
  } catch {
    return 'failed';
  }
}
