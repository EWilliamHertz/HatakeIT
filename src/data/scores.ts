export interface ScoreEntry {
  name: string;
  score: number;
  lines: number;
  level: number;
  createdAt: string;
}

export interface LeaderboardPayload {
  entries: ScoreEntry[];
  total: number;
}

export interface SubmitScoreResponse extends LeaderboardPayload {
  rank: number;
}

export const SCORE_NAME_MAX = 20;
export const SCORE_LIMIT = 10;
