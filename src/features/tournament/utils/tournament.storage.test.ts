
import { describe, it, expect } from 'vitest';

import {
  loadOptions,
  saveOptions,
  clearOptions,
  loadTournament,
  saveTournament,
  clearTournament,
} from './tournament.storage';

import { createRound } from './tournament.utils';

import {
  STORAGE_KEYS,
  MAX_OPTIONS,
  MAX_OPTION_LENGTH,
} from '../constants';

import type {
  TournamentOption,
  TournamentState,
} from '../types/tournament.types';

// Test data factories
function createOptions(
  count = 4
): TournamentOption[] {
  return Array.from(
    { length: count },
    (_, index) => ({
      id: `option-${index + 1}`,
      label: `Seçenek ${index + 1}`,
    })
  );
}

function createIdleState(): TournamentState {
  return {
    status: 'idle',
    rounds: [],
    currentRoundIndex: 0,
    currentMatchIndex: 0,
    winner: null,
    totalMatches: 0,
    completedMatches: 0,
  };
}

function createPlayingState(): TournamentState {
  return {
    ...createIdleState(),
    status: 'playing',
    rounds: [
      createRound(createOptions(4), 1),
    ],
    totalMatches: 3,
  };
}

function createCompletedState(): TournamentState {
  const round = createRound(createOptions(2), 1);
  const winner = round.matches[0].optionA;

  round.matches[0].winner = winner;

  return {
    ...createIdleState(),
    status: 'completed',
    rounds: [round],
    winner,
    totalMatches: 1,
    completedMatches: 1,
  };
}

function storeRaw(
  key: string,
  value: unknown
) {
  localStorage.setItem(
    key,
    JSON.stringify(value)
  );
}

// Options
describe('loadOptions', () => {
  it('should return an empty array without stored data', () => {
    expect(loadOptions()).toEqual([]);
  });

  it('should return valid stored options', () => {
    const options = createOptions();

    storeRaw(STORAGE_KEYS.OPTIONS, options);

    expect(loadOptions()).toEqual(options);
  });

  it('should reject invalid JSON', () => {
    localStorage.setItem(
      STORAGE_KEYS.OPTIONS,
      '{invalid-json'
    );

    expect(loadOptions()).toEqual([]);
  });

  it.each([
    null,
    123,
    'invalid',
    {},
    true,
  ])('should reject invalid data %j', (value) => {
    storeRaw(STORAGE_KEYS.OPTIONS, value);

    expect(loadOptions()).toEqual([]);
  });

  it('should reject too many options', () => {
    storeRaw(
      STORAGE_KEYS.OPTIONS,
      createOptions(MAX_OPTIONS + 1)
    );

    expect(loadOptions()).toEqual([]);
  });

  it.each([
    { id: '', label: 'Pizza' },
    { id: 123, label: 'Pizza' },
    { id: '1', label: '' },
    { id: '1', label: '   ' },
    { id: '1', label: 123 },
    {
      id: '1',
      label: 'a'.repeat(MAX_OPTION_LENGTH + 1),
    },
    null,
    [],
    'invalid',
  ])('should reject invalid option %j', (option) => {
    storeRaw(STORAGE_KEYS.OPTIONS, [option]);

    expect(loadOptions()).toEqual([]);
  });

  it('should reject duplicate ids', () => {
    storeRaw(STORAGE_KEYS.OPTIONS, [
      { id: '1', label: 'Pizza' },
      { id: '1', label: 'Makarna' },
    ]);

    expect(loadOptions()).toEqual([]);
  });

  it('should reject duplicate labels', () => {
    storeRaw(STORAGE_KEYS.OPTIONS, [
      { id: '1', label: 'Pizza' },
      { id: '2', label: 'Pizza' },
    ]);

    expect(loadOptions()).toEqual([]);
  });

  it('should reject normalized duplicate labels', () => {
    storeRaw(STORAGE_KEYS.OPTIONS, [
      { id: '1', label: 'PİZZA' },
      { id: '2', label: ' pizza ' },
    ]);

    expect(loadOptions()).toEqual([]);
  });
});

describe('saveOptions', () => {
  it('should save options', () => {
    const options = createOptions();

    expect(saveOptions(options)).toBe(true);
    expect(loadOptions()).toEqual(options);
  });

  it('should update existing options', () => {
    saveOptions(createOptions(4));

    const updatedOptions = createOptions(6);

    saveOptions(updatedOptions);

    expect(loadOptions()).toEqual(
      updatedOptions
    );
  });

  it('should clear storage for an empty list', () => {
    saveOptions(createOptions());

    expect(saveOptions([])).toBe(true);

    expect(
      localStorage.getItem(STORAGE_KEYS.OPTIONS)
    ).toBeNull();
  });
});

describe('clearOptions', () => {
  it('should remove stored options', () => {
    saveOptions(createOptions());

    expect(clearOptions()).toBe(true);
    expect(loadOptions()).toEqual([]);
  });

  it('should preserve tournament data', () => {
    const state = createPlayingState();

    saveTournament(state);
    saveOptions(createOptions());

    clearOptions();

    expect(loadTournament()).toEqual(state);
  });
});

// Tournament
describe('loadTournament', () => {
  it('should return null without stored data', () => {
    expect(loadTournament()).toBeNull();
  });

  it('should restore a playing tournament', () => {
    const state = createPlayingState();

    storeRaw(STORAGE_KEYS.TOURNAMENT, state);

    expect(loadTournament()).toEqual(state);
  });

  it('should restore tournament progress', () => {
    const state = createPlayingState();
    const firstMatch = state.rounds[0].matches[0];

    firstMatch.winner = firstMatch.optionA;

    state.completedMatches = 1;
    state.currentMatchIndex = 1;

    storeRaw(STORAGE_KEYS.TOURNAMENT, state);

    expect(loadTournament()).toEqual(state);
  });

  it('should restore a completed tournament', () => {
    const state = createCompletedState();

    storeRaw(STORAGE_KEYS.TOURNAMENT, state);

    expect(loadTournament()).toEqual(state);
  });

  it('should reject invalid JSON', () => {
    localStorage.setItem(
      STORAGE_KEYS.TOURNAMENT,
      '{invalid-json'
    );

    expect(loadTournament()).toBeNull();
  });

  it.each([
    null,
    true,
    123,
    [],
    'invalid',
    {},
  ])('should reject invalid state %j', (value) => {
    storeRaw(STORAGE_KEYS.TOURNAMENT, value);

    expect(loadTournament()).toBeNull();
  });

  it.each([
    { status: 'idle' },
    { status: 'invalid' },
    { rounds: null },
    { rounds: [] },
    { currentRoundIndex: -1 },
    { currentRoundIndex: 5 },
    { currentRoundIndex: 0.5 },
    { currentRoundIndex: '0' },
    { currentMatchIndex: -1 },
    { currentMatchIndex: 99 },
    { currentMatchIndex: 0.5 },
    { currentMatchIndex: '0' },
    { totalMatches: 0 },
    { totalMatches: MAX_OPTIONS },
    { totalMatches: 1.5 },
    { totalMatches: '3' },
    { completedMatches: -1 },
    { completedMatches: 4 },
    { completedMatches: 0.5 },
    { completedMatches: '0' },
    { completedMatches: 1 },
    { winner: { id: '1', label: 'Pizza' } },
  ])('should reject invalid fields %j', (fields) => {
    storeRaw(STORAGE_KEYS.TOURNAMENT, {
      ...createPlayingState(),
      ...fields,
    });

    expect(loadTournament()).toBeNull();
  });

  it.each([
    { number: 0 },
    { number: 1.5 },
    { number: '1' },
    { matches: [] },
    { matches: null },
    { byes: null },
    { byes: [{ id: '', label: 'Invalid' }] },
  ])('should reject invalid round %j', (fields) => {
    const state = createPlayingState();

    storeRaw(STORAGE_KEYS.TOURNAMENT, {
      ...state,
      rounds: [
        {
          ...state.rounds[0],
          ...fields,
        },
      ],
    });

    expect(loadTournament()).toBeNull();
  });

  it.each([
    { id: 123 },
    { optionA: null },
    { optionB: null },
    { winner: {} },
    {
      winner: {
        id: 'unknown-option',
        label: 'Unknown',
      },
    },
  ])('should reject invalid match %j', (fields) => {
    const state = createPlayingState();
    const round = state.rounds[0];

    storeRaw(STORAGE_KEYS.TOURNAMENT, {
      ...state,
      rounds: [
        {
          ...round,
          matches: [
            {
              ...round.matches[0],
              ...fields,
            },
            ...round.matches.slice(1),
          ],
        },
      ],
    });

    expect(loadTournament()).toBeNull();
  });

  it('should reject a match with identical options', () => {
    const state = createPlayingState();
    const match = state.rounds[0].matches[0];

    match.optionB = match.optionA;

    storeRaw(STORAGE_KEYS.TOURNAMENT, state);

    expect(loadTournament()).toBeNull();
  });

  it('should reject an already completed current match', () => {
    const state = createPlayingState();
    const match = state.rounds[0].matches[0];

    match.winner = match.optionA;
    state.completedMatches = 1;

    storeRaw(STORAGE_KEYS.TOURNAMENT, state);

    expect(loadTournament()).toBeNull();
  });

  it('should reject a completed tournament without a winner', () => {
    const state = createCompletedState();

    state.winner = null;

    storeRaw(STORAGE_KEYS.TOURNAMENT, state);

    expect(loadTournament()).toBeNull();
  });

  it('should reject a completed tournament with incorrect progress', () => {
    const state = createCompletedState();

    state.totalMatches = 3;

    storeRaw(STORAGE_KEYS.TOURNAMENT, state);

    expect(loadTournament()).toBeNull();
  });

  it('should reject an incorrect tournament winner', () => {
    const state = createCompletedState();

    state.winner =
      state.rounds[0].matches[0].optionB;

    storeRaw(STORAGE_KEYS.TOURNAMENT, state);

    expect(loadTournament()).toBeNull();
  });
});

describe('saveTournament', () => {
  it('should save a playing tournament', () => {
    const state = createPlayingState();

    expect(saveTournament(state)).toBe(true);
    expect(loadTournament()).toEqual(state);
  });

  it('should save a completed tournament', () => {
    const state = createCompletedState();

    expect(saveTournament(state)).toBe(true);
    expect(loadTournament()).toEqual(state);
  });

  it('should clear storage for idle state', () => {
    saveTournament(createPlayingState());

    expect(
      saveTournament(createIdleState())
    ).toBe(true);

    expect(
      localStorage.getItem(STORAGE_KEYS.TOURNAMENT)
    ).toBeNull();
  });
});

describe('clearTournament', () => {
  it('should remove stored tournament', () => {
    saveTournament(createPlayingState());

    expect(clearTournament()).toBe(true);
    expect(loadTournament()).toBeNull();
  });

  it('should preserve stored options', () => {
    const options = createOptions();

    saveOptions(options);
    saveTournament(createPlayingState());

    clearTournament();

    expect(loadOptions()).toEqual(options);
  });
});
