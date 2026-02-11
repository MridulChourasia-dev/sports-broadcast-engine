import { create } from 'zustand';

export interface Team {
  id: number;
  name: string;
  logo_url?: string;
  created_at: string;
}

export interface Match {
  id: number;
  team_a_id: number;
  team_b_id: number;
  status: 'UPCOMING' | 'LIVE' | 'COMPLETED';
  detailed_status?: string;
  start_time: string;
  created_at: string;
  team_a?: Team;
  team_b?: Team;
  score?: Score;
}

export interface Score {
  id: number;
  match_id: number;
  runs: number;
  wickets: number;
  target_runs?: number;
  overs: string;
  last_event?: string;
  last_updated: string;
}

export interface ScoreUpdate {
  match_id: number;
  runs: number;
  wickets: number;
  overs: string;
  target_runs?: number;
  event?: string;
  detailed_status?: string;
  timestamp?: string;
}

interface MatchStore {
  matches: Match[];
  currentMatch: Match | null;
  currentScore: Score | null;
  eventHistory: ScoreUpdate[];
  isConnected: boolean;
  setMatches: (matches: Match[]) => void;
  setCurrentMatch: (match: Match | null) => void;
  setCurrentScore: (score: Score | null) => void;
  updateScore: (scoreUpdate: ScoreUpdate) => void;
  setIsConnected: (connected: boolean) => void;
  clearHistory: () => void;
}

export const useMatchStore = create<MatchStore>((set) => ({
  matches: [],
  currentMatch: null,
  currentScore: null,
  eventHistory: [],
  isConnected: false,

  setMatches: (matches) => set({ matches }),

  setCurrentMatch: (match) => set({ currentMatch: match }),

  setCurrentScore: (score) => set({ currentScore: score }),

  updateScore: (scoreUpdate) => set((state) => {
    const isNewEvent = scoreUpdate.event && scoreUpdate.event !== 'NONE';
    const newHistory = isNewEvent
      ? [scoreUpdate, ...state.eventHistory].slice(0, 10)
      : state.eventHistory;

    if (state.currentMatch?.id === scoreUpdate.match_id) {
      return {
        currentMatch: {
          ...state.currentMatch,
          detailed_status: scoreUpdate.detailed_status || state.currentMatch.detailed_status
        },
        currentScore: {
          id: state.currentScore?.id || 0,
          match_id: scoreUpdate.match_id,
          runs: scoreUpdate.runs,
          wickets: scoreUpdate.wickets,
          target_runs: scoreUpdate.target_runs || state.currentScore?.target_runs,
          overs: scoreUpdate.overs,
          last_event: scoreUpdate.event,
          last_updated: scoreUpdate.timestamp || new Date().toISOString(),
        },
        eventHistory: newHistory
      };
    }
    return state;
  }),

  setIsConnected: (connected) => set({ isConnected: connected }),

  clearHistory: () => set({ eventHistory: [] }),
}));
