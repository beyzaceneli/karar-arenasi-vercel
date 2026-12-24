
import { useEffect, useState } from 'react';

import type {
  TournamentOption,
  TournamentState,
} from '../types/tournament.types';

import {
  createInitialRound,
  createRound,
  getRoundWinners,
  isRoundCompleted,
} from '../utils/tournament.utils';

import {
  MIN_OPTIONS,
  MAX_OPTIONS,
} from '../constants';

import {
  loadTournament,
  saveTournament,
  clearTournament,
  clearOptions,
} from '../utils/tournament.storage';

const initialState: TournamentState = {
  status: 'idle',
  rounds: [],
  currentRoundIndex: 0,
  currentMatchIndex: 0,
  winner: null,
  totalMatches: 0,
  completedMatches: 0,
};

function useTournament() {
  const [state, setState] =
    useState<TournamentState>(
      () => loadTournament() ?? initialState
    );

  // Persist tournament
  useEffect(() => {
    saveTournament(state);
  }, [state]);

  const currentRound =
    state.rounds[state.currentRoundIndex] ?? null;

  const currentMatch =
    state.status === 'playing'
      ? currentRound?.matches[state.currentMatchIndex] ?? null
      : null;

  const progress =
    state.totalMatches > 0
      ? Math.round(
          (state.completedMatches / state.totalMatches) * 100
        )
      : 0;

  // Start tournament
  const startTournament = (
    options: TournamentOption[]
  ) => {
    if (
      options.length < MIN_OPTIONS ||
      options.length > MAX_OPTIONS
    ) {
      return;
    }

    const firstRound = createInitialRound(options);

    const nextState: TournamentState = {
      ...initialState,
      status: 'playing',
      rounds: [firstRound],
      totalMatches: options.length - 1,
    };

    setState(nextState);
  };

  // Select match winner
  const selectWinner = (optionId: string) => {
    if (
      state.status !== 'playing' ||
      !currentRound ||
      !currentMatch ||
      currentMatch.winner
    ) {
      return;
    }

    const winner = [
      currentMatch.optionA,
      currentMatch.optionB,
    ].find((option) => option.id === optionId);

    if (!winner) return;

    const updatedMatches = currentRound.matches.map(
      (match) =>
        match.id === currentMatch.id
          ? { ...match, winner }
          : match
    );

    const updatedRound = {
      ...currentRound,
      matches: updatedMatches,
    };

    const updatedRounds = state.rounds.map(
      (round, index) =>
        index === state.currentRoundIndex
          ? updatedRound
          : round
    );

    const completedMatches =
      state.completedMatches + 1;

    // Continue current round
    if (!isRoundCompleted(updatedRound)) {
      setState({
        ...state,
        rounds: updatedRounds,
        currentMatchIndex:
          state.currentMatchIndex + 1,
        completedMatches,
      });

      return;
    }

    const roundWinners =
      getRoundWinners(updatedRound);

    // Complete tournament
    if (roundWinners.length === 1) {
      setState({
        ...state,
        status: 'completed',
        rounds: updatedRounds,
        winner: roundWinners[0],
        completedMatches,
      });

      return;
    }

    // Create next round
    const nextRound = createRound(
      roundWinners,
      currentRound.number + 1
    );

    setState({
      ...state,
      rounds: [...updatedRounds, nextRound],
      currentRoundIndex:
        state.currentRoundIndex + 1,
      currentMatchIndex: 0,
      completedMatches,
    });
  };

  // Reset tournament
  const resetTournament = () => {
    clearTournament();
    clearOptions();
    setState(initialState);
  };

  return {
    ...state,
    currentRound,
    currentMatch,
    progress,
    startTournament,
    selectWinner,
    resetTournament,
  };
}

export default useTournament;
