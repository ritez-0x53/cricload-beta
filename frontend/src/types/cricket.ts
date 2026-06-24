export type MatchStatus = "live" | "upcoming" | "completed";

export interface Team {
  id: string;
  name: string;
  short: string;
  color: string;
  logo: string; // emoji or initials
}

export interface BatterStat {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  out?: string;
  onStrike?: boolean;
}

export interface BowlerStat {
  name: string;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number;
  bowling?: boolean;
}

export interface FallOfWicket {
  wicket: number;
  runs: number;
  over: number;
  player: string;
}

export interface Partnership {
  batters: [string, string];
  runs: number;
  balls: number;
}

export interface InningsScore {
  teamId: string;
  runs: number;
  wickets: number;
  overs: number;
  totalOvers: number;
  runRate: number;
  extras: number;
  batters: BatterStat[];
  bowlers: BowlerStat[];
  fow: FallOfWicket[];
  partnerships: Partnership[];
}

export interface CommentaryItem {
  id: string;
  over: number;
  ball: number;
  runs: number;
  text: string;
  type: "normal" | "boundary" | "six" | "wicket" | "wide" | "noball";
}

export interface MomentumPoint {
  over: number;
  teamA: number;
  teamB: number;
}

export interface RunRatePoint {
  over: number;
  current: number;
  required: number | null;
  projected: number;
}

export interface Match {
  id: string;
  series: string;
  matchType?: string;
  status: MatchStatus;
  venue: string;
  startTime: string; // ISO
  toss?: string;
  result?: string;
  teamA: Team;
  teamB: Team;
  innings: InningsScore[];
  battingTeamId?: string;
  currentBall?: number; // total balls bowled in current innings
  recentBalls?: string[]; // e.g. ["4", "1", "W", "0", "6", "2"]
  target?: number;
  commentary: CommentaryItem[];
  momentum: MomentumPoint[];
  runRateHistory: RunRatePoint[];
}