
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';

import useTournament from './useTournament';

import type {
  TournamentOption,
} from '../types/tournament.types';

import {
  MIN_OPTIONS,
  MAX_OPTIONS,
  STORAGE_KEYS,
} from '../constants';

import {
  loadTournament,
  saveOptions,
  loadOptions,
} from '../utils/tournament.storage';

// Test helpers
function createOptions(
  count: number
): TournamentOption[] {
  return Array.from(
    { length: count },
    (_, index) => ({
      id: `option-${index + 1}`,
      label: `Seçenek ${index + 1}`,
    })
  );
}

function setupHook() {
  return renderHook(() => useTournament());
}

type HookResult = {
  current: ReturnType<typeof useTournament>;
};

function startTournament(
  result: HookResult,
  count: number
) {
  const options = createOptions(count);

  act(() => {
    result.current.startTournament(options);
  });

  return options;
}

function selectCurrentWinner(
  result: HookResult,
  side: 'A' | 'B' = 'A'
) {
  const match = result.current.currentMatch;

  if (!match) {
    throw new Error('Aktif karşılaşma bulunamadı.');
  }

  const option =
    side === 'A' ? match.optionA : match.optionB;

  act(() => {
    result.current.selectWinner(option.id);
  });

  return option;
}

function completeTournament(result: HookResult) {
  for (
    let index = 0;
    index < MAX_OPTIONS - 1 &&
    result.current.status === 'playing';
    index++
  ) {
    selectCurrentWinner(result);
  }

  expect(result.current.status).toBe('completed');
}

describe('useTournament', () => {
  describe('Initial state', () => {
    it('should initialize in idle status', () => {
      const { result } = setupHook();

      expect(result.current.status).toBe('idle');
    });

    it('should initialize without rounds', () => {
      const { result } = setupHook();

      expect(result.current.rounds).toEqual([]);
      expect(result.current.currentRound).toBeNull();
    });

    it('should initialize without a current match', () => {
      const { result } = setupHook();

      expect(result.current.currentMatch).toBeNull();
    });

    it('should initialize without a winner', () => {
      const { result } = setupHook();

      expect(result.current.winner).toBeNull();
    });

    it('should initialize with zero progress', () => {
      const { result } = setupHook();

      expect(result.current.progress).toBe(0);
      expect(result.current.totalMatches).toBe(0);
      expect(result.current.completedMatches).toBe(0);
    });

    it('should initialize round and match indexes', () => {
      const { result } = setupHook();

      expect(result.current.currentRoundIndex).toBe(0);
      expect(result.current.currentMatchIndex).toBe(0);
    });
  });

  describe('Starting a tournament', () => {
    it('should change status to playing', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      expect(result.current.status).toBe('playing');
    });

    it('should create the first round', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      expect(result.current.rounds).toHaveLength(1);
      expect(result.current.currentRound?.number).toBe(1);
    });

    it('should create an active match', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      expect(result.current.currentMatch).not.toBeNull();
      expect(result.current.currentMatch?.winner).toBeNull();
    });

    it('should calculate the total number of matches', () => {
      const { result } = setupHook();

      startTournament(result, 8);

      expect(result.current.totalMatches).toBe(7);
    });

    it.each([0, MIN_OPTIONS - 1, MAX_OPTIONS + 1])(
      'should reject %i options',
      (count) => {
        const { result } = setupHook();

        startTournament(result, count);

        expect(result.current.status).toBe('idle');
        expect(result.current.rounds).toEqual([]);
      }
    );

    it('should accept the minimum option count', () => {
      const { result } = setupHook();

      startTournament(result, MIN_OPTIONS);

      expect(result.current.status).toBe('playing');
      expect(result.current.totalMatches).toBe(1);
    });

    it('should accept the maximum option count', () => {
      const { result } = setupHook();

      startTournament(result, MAX_OPTIONS);

      expect(result.current.status).toBe('playing');
      expect(result.current.totalMatches).toBe(
        MAX_OPTIONS - 1
      );
    });
  });

  describe('Selecting a winner', () => {
    it('should record the selected option as winner', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      const selected = selectCurrentWinner(result);

      expect(
        result.current.rounds[0].matches[0].winner
      ).toEqual(selected);
    });

    it('should support selecting option B', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      const selected = selectCurrentWinner(result, 'B');

      expect(
        result.current.rounds[0].matches[0].winner
      ).toEqual(selected);
    });

    it('should increment completed matches', () => {
      const { result } = setupHook();

      startTournament(result, 4);
      selectCurrentWinner(result);

      expect(result.current.completedMatches).toBe(1);
    });

    it('should advance to the next match', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      const firstMatchId =
        result.current.currentMatch?.id;

      selectCurrentWinner(result);

      expect(result.current.currentMatchIndex).toBe(1);

      expect(result.current.currentMatch?.id).not.toBe(
        firstMatchId
      );
    });

    it('should ignore unknown option ids', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      act(() => {
        result.current.selectWinner('unknown-id');
      });

      expect(result.current.completedMatches).toBe(0);
      expect(result.current.currentMatch?.winner).toBeNull();
    });

    it('should ignore selections while idle', () => {
      const { result } = setupHook();

      act(() => {
        result.current.selectWinner('option-1');
      });

      expect(result.current.status).toBe('idle');
      expect(result.current.completedMatches).toBe(0);
    });

    it('should ignore selections after completion', () => {
      const { result } = setupHook();

      startTournament(result, 2);
      selectCurrentWinner(result);

      const winner = result.current.winner;

      act(() => {
        result.current.selectWinner('option-2');
      });

      expect(result.current.winner).toEqual(winner);
      expect(result.current.completedMatches).toBe(1);
    });
  });

  describe('Round transitions', () => {
    it('should create the next round', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      selectCurrentWinner(result);
      selectCurrentWinner(result);

      expect(result.current.rounds).toHaveLength(2);
      expect(result.current.currentRoundIndex).toBe(1);
      expect(result.current.currentRound?.number).toBe(2);
    });

    it('should reset the match index in a new round', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      selectCurrentWinner(result);
      selectCurrentWinner(result);

      expect(result.current.currentMatchIndex).toBe(0);
    });

    it('should advance only winning options', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      const firstWinner = selectCurrentWinner(result);
      const secondWinner = selectCurrentWinner(result);

      const match = result.current.currentMatch;

      expect([
        match?.optionA,
        match?.optionB,
      ]).toEqual(
        expect.arrayContaining([
          firstWinner,
          secondWinner,
        ])
      );
    });

    it('should advance options with byes', () => {
      const { result } = setupHook();

      startTournament(result, 5);

      const byes = [
        ...(result.current.currentRound?.byes ?? []),
      ];

      expect(byes).toHaveLength(3);

      const winner = selectCurrentWinner(result);

      const participants =
        result.current.currentRound?.matches.flatMap(
          (match) => [
            match.optionA,
            match.optionB,
          ]
        );

      expect(participants).toHaveLength(4);

      expect(participants).toEqual(
        expect.arrayContaining([...byes, winner])
      );
    });
  });

  describe('Progress calculation', () => {
    it('should start with zero progress', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      expect(result.current.progress).toBe(0);
    });

    it('should calculate progress after each match', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      selectCurrentWinner(result);
      expect(result.current.progress).toBe(33);

      selectCurrentWinner(result);
      expect(result.current.progress).toBe(67);

      selectCurrentWinner(result);
      expect(result.current.progress).toBe(100);
    });

    it('should calculate progress for odd option counts', () => {
      const { result } = setupHook();

      startTournament(result, 5);

      selectCurrentWinner(result);

      expect(result.current.progress).toBe(25);
    });
  });

  describe('Completing a tournament', () => {
    it('should complete a two-option tournament', () => {
      const { result } = setupHook();

      startTournament(result, 2);

      const winner = selectCurrentWinner(result);

      expect(result.current.status).toBe('completed');
      expect(result.current.winner).toEqual(winner);
    });

    it('should have no active match after completion', () => {
      const { result } = setupHook();

      startTournament(result, 2);
      completeTournament(result);

      expect(result.current.currentMatch).toBeNull();
    });

    it.each(
      Array.from(
        { length: MAX_OPTIONS - MIN_OPTIONS + 1 },
        (_, index) => index + MIN_OPTIONS
      )
    )(
      'should complete a tournament with %i options',
      (count) => {
        const { result } = setupHook();

        const options = startTournament(result, count);

        completeTournament(result);

        expect(result.current.winner).not.toBeNull();

        expect(options).toContainEqual(
          result.current.winner
        );

        expect(result.current.totalMatches).toBe(
          count - 1
        );

        expect(result.current.completedMatches).toBe(
          count - 1
        );

        expect(result.current.progress).toBe(100);

        expect(result.current.rounds).toHaveLength(
          Math.ceil(Math.log2(count))
        );
      }
    );
  });

  describe('Resetting a tournament', () => {
    it('should reset a playing tournament', () => {
      const { result } = setupHook();

      startTournament(result, 4);
      selectCurrentWinner(result);

      act(() => {
        result.current.resetTournament();
      });

      expect(result.current.status).toBe('idle');
      expect(result.current.rounds).toEqual([]);
      expect(result.current.winner).toBeNull();
      expect(result.current.progress).toBe(0);
      expect(result.current.totalMatches).toBe(0);
      expect(result.current.completedMatches).toBe(0);
      expect(result.current.currentRoundIndex).toBe(0);
      expect(result.current.currentMatchIndex).toBe(0);
    });

    it('should reset a completed tournament', () => {
      const { result } = setupHook();

      startTournament(result, 2);
      completeTournament(result);

      act(() => {
        result.current.resetTournament();
      });

      expect(result.current.status).toBe('idle');
      expect(result.current.winner).toBeNull();
    });

    it('should clear stored tournament and options', () => {
      const { result } = setupHook();

      const options = startTournament(result, 4);

      saveOptions(options);

      act(() => {
        result.current.resetTournament();
      });

      expect(loadTournament()).toBeNull();
      expect(loadOptions()).toEqual([]);
    });

    it('should allow a new tournament after reset', () => {
      const { result } = setupHook();

      startTournament(result, 4);
      completeTournament(result);

      act(() => {
        result.current.resetTournament();
      });

      startTournament(result, 8);

      expect(result.current.status).toBe('playing');
      expect(result.current.totalMatches).toBe(7);
      expect(result.current.completedMatches).toBe(0);
      expect(result.current.winner).toBeNull();
    });
  });

  describe('LocalStorage persistence', () => {
    it('should persist a started tournament', () => {
      const { result } = setupHook();

      startTournament(result, 4);

      const saved = loadTournament();

      expect(saved?.status).toBe('playing');
      expect(saved?.rounds).toEqual(
        result.current.rounds
      );
    });

    it('should persist tournament progress', () => {
      const { result } = setupHook();

      startTournament(result, 4);
      selectCurrentWinner(result);

      const saved = loadTournament();

      expect(saved?.completedMatches).toBe(1);
      expect(saved?.currentMatchIndex).toBe(1);
    });

    it('should restore a playing tournament after remounting', () => {
      const firstHook = setupHook();

      startTournament(firstHook.result, 8);
      selectCurrentWinner(firstHook.result);

      const savedMatch =
        firstHook.result.current.currentMatch;

      const savedRounds =
        firstHook.result.current.rounds;

      const savedProgress =
        firstHook.result.current.progress;

      firstHook.unmount();

      const secondHook = setupHook();

      expect(secondHook.result.current.status).toBe(
        'playing'
      );

      expect(secondHook.result.current.currentMatch).toEqual(
        savedMatch
      );

      expect(secondHook.result.current.rounds).toEqual(
        savedRounds
      );

      expect(secondHook.result.current.progress).toBe(
        savedProgress
      );
    });

    it('should continue a restored tournament', () => {
      const firstHook = setupHook();

      startTournament(firstHook.result, 5);
      selectCurrentWinner(firstHook.result);

      firstHook.unmount();

      const secondHook = setupHook();

      completeTournament(secondHook.result);

      expect(
        secondHook.result.current.completedMatches
      ).toBe(4);

      expect(secondHook.result.current.progress).toBe(100);
    });

    it('should restore a completed tournament', () => {
      const firstHook = setupHook();

      startTournament(firstHook.result, 4);
      completeTournament(firstHook.result);

      const winner = firstHook.result.current.winner;

      firstHook.unmount();

      const secondHook = setupHook();

      expect(secondHook.result.current.status).toBe(
        'completed'
      );

      expect(secondHook.result.current.winner).toEqual(
        winner
      );

      expect(secondHook.result.current.progress).toBe(100);
    });

    it('should safely handle corrupted storage', () => {
      localStorage.setItem(
        STORAGE_KEYS.TOURNAMENT,
        '{invalid-json'
      );

      const { result } = setupHook();

      expect(result.current.status).toBe('idle');
      expect(result.current.rounds).toEqual([]);
      expect(result.current.winner).toBeNull();
    });

    it('should remove invalid tournament storage', () => {
      localStorage.setItem(
        STORAGE_KEYS.TOURNAMENT,
        JSON.stringify({
          status: 'playing',
          rounds: [],
        })
      );

      setupHook();

      expect(
        localStorage.getItem(STORAGE_KEYS.TOURNAMENT)
      ).toBeNull();
    });
  });
});
