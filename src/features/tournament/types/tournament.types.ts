
export interface TournamentOption {
  id: string;
  label: string;
}

export interface Match {
  id: string;
  optionA: TournamentOption;
  optionB: TournamentOption;
  winner: TournamentOption | null;
}

export interface Round {
  number: number;
  matches: Match[];
  byes: TournamentOption[];
}

export type TournamentStatus =
  | 'idle'
  | 'playing'
  | 'completed';

export interface TournamentState {
  status: TournamentStatus;
  rounds: Round[];
  currentRoundIndex: number;
  currentMatchIndex: number;
  winner: TournamentOption | null;
  totalMatches: number;
  completedMatches: number;
}
