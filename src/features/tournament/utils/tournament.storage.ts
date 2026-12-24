
import {
  getStorageItem,
  setStorageItem,
  removeStorageItem,
} from '../../../utils/storage.utils';

import {
  MIN_OPTIONS,
  MAX_OPTIONS,
  MAX_OPTION_LENGTH,
  STORAGE_KEYS,
} from '../constants';

import type {
  TournamentOption,
  TournamentState,
  Match,
  Round,
} from '../types/tournament.types';

// Object validation
function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Option validation
function isValidOption(
  value: unknown
): value is TournamentOption {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.label === 'string' &&
    value.label.trim().length > 0 &&
    value.label.length <= MAX_OPTION_LENGTH
  );
}

// Match validation
function isValidMatch(
  value: unknown
): value is Match {
  if (!isRecord(value)) return false;

  if (
    typeof value.id !== 'string' ||
    !isValidOption(value.optionA) ||
    !isValidOption(value.optionB) ||
    value.optionA.id === value.optionB.id
  ) {
    return false;
  }

  return (
    value.winner === null ||
    (
      isValidOption(value.winner) &&
      (
        value.winner.id === value.optionA.id ||
        value.winner.id === value.optionB.id
      )
    )
  );
}

// Round validation
function isValidRound(
  value: unknown
): value is Round {
  if (!isRecord(value)) return false;

  return (
    typeof value.number === 'number' &&
    Number.isInteger(value.number) &&
    value.number > 0 &&
    Array.isArray(value.matches) &&
    value.matches.length > 0 &&
    value.matches.every(isValidMatch) &&
    Array.isArray(value.byes) &&
    value.byes.every(isValidOption)
  );
}

// Tournament state validation
function isValidTournament(
  value: unknown
): value is TournamentState {
  if (!isRecord(value)) return false;

  if (
    value.status !== 'playing' &&
    value.status !== 'completed'
  ) {
    return false;
  }

  if (
    !Array.isArray(value.rounds) ||
    value.rounds.length === 0 ||
    value.rounds.length > Math.ceil(Math.log2(MAX_OPTIONS)) ||
    !value.rounds.every(isValidRound)
  ) {
    return false;
  }

  const {
    rounds,
    currentRoundIndex,
    currentMatchIndex,
    totalMatches,
    completedMatches,
    winner,
  } = value;

  if (
    typeof currentRoundIndex !== 'number' ||
    !Number.isInteger(currentRoundIndex) ||
    currentRoundIndex < 0 ||
    currentRoundIndex !== rounds.length - 1 ||
    typeof currentMatchIndex !== 'number' ||
    !Number.isInteger(currentMatchIndex) ||
    currentMatchIndex < 0 ||
    typeof totalMatches !== 'number' ||
    !Number.isInteger(totalMatches) ||
    totalMatches < MIN_OPTIONS - 1 ||
    totalMatches > MAX_OPTIONS - 1 ||
    typeof completedMatches !== 'number' ||
    !Number.isInteger(completedMatches) ||
    completedMatches < 0 ||
    completedMatches > totalMatches
  ) {
    return false;
  }

  const currentRound = rounds[currentRoundIndex];
  const currentMatch =
    currentRound.matches[currentMatchIndex];

  if (!currentMatch) return false;

  const recordedMatches = rounds.reduce(
    (count, round) =>
      count +
      round.matches.filter(
        (match) => match.winner !== null
      ).length,
    0
  );

  if (recordedMatches !== completedMatches) {
    return false;
  }

  if (value.status === 'playing') {
    return (
      winner === null &&
      currentMatch.winner === null &&
      completedMatches < totalMatches
    );
  }

  return (
    isValidOption(winner) &&
    completedMatches === totalMatches &&
    currentMatch.winner?.id === winner.id
  );
}

// Load options
export function loadOptions(): TournamentOption[] {
  const data = getStorageItem<unknown>(
    STORAGE_KEYS.OPTIONS
  );

  if (
    !Array.isArray(data) ||
    data.length > MAX_OPTIONS ||
    !data.every(isValidOption)
  ) {
    return [];
  }

  const ids = new Set(
    data.map((option) => option.id)
  );

  const labels = new Set(
    data.map((option) =>
      option.label.trim().toLocaleLowerCase('tr-TR')
    )
  );

  if (
    ids.size !== data.length ||
    labels.size !== data.length
  ) {
    return [];
  }

  return data;
}

// Save options
export function saveOptions(
  options: TournamentOption[]
): boolean {
  if (options.length === 0) {
    return clearOptions();
  }

  return setStorageItem(
    STORAGE_KEYS.OPTIONS,
    options
  );
}

// Clear options
export function clearOptions(): boolean {
  return removeStorageItem(STORAGE_KEYS.OPTIONS);
}

// Load tournament
export function loadTournament(): TournamentState | null {
  const data = getStorageItem<unknown>(
    STORAGE_KEYS.TOURNAMENT
  );

  if (!isValidTournament(data)) {
    return null;
  }

  return data;
}

// Save tournament
export function saveTournament(
  state: TournamentState
): boolean {
  if (state.status === 'idle') {
    return clearTournament();
  }

  return setStorageItem(
    STORAGE_KEYS.TOURNAMENT,
    state
  );
}

// Clear tournament
export function clearTournament(): boolean {
  return removeStorageItem(
    STORAGE_KEYS.TOURNAMENT
  );
}
