import type { InningsScore, Match, MomentumPoint, RunRatePoint } from "@/types/cricket";

export interface WinProbability {
  teamA: number;
  teamB: number;
  favourite: "teamA" | "teamB" | "tie";
  confidence: number;
}

/** Chase target: explicit field or first-innings total + 1. */
export function chaseTarget(match: Match): number | null {
  if (match.target != null) return match.target;
  if (match.innings.length < 2) return null;
  return match.innings[0].runs + 1;
}

function parScore(totalOvers: number): number {
  if (totalOvers <= 10) return 90;
  if (totalOvers <= 20) return 165;
  if (totalOvers <= 50) return 260;
  return 300;
}

function ballsLeftIn(innings: InningsScore): number {
  const bowled = Math.round(innings.overs * 6);
  return Math.max(0, innings.totalOvers * 6 - bowled);
}

/**
 * Calculate win probability from match state.
 * Heuristic only — no ML. Considers required run rate vs current run rate,
 * wickets in hand, balls remaining, and recent momentum.
 */
export function calculateWinProbability(match: Match): WinProbability {
  return winProbabilityAt(match);
}

function winProbabilityAt(match: Match, ignoreResult = false): WinProbability {
  if (match.status === "upcoming" || match.innings.length === 0) {
    return { teamA: 50, teamB: 50, favourite: "tie", confidence: 0 };
  }

  if (!ignoreResult && match.status === "completed" && match.result) {
    const aWon = match.result.toLowerCase().includes(match.teamA.short.toLowerCase());
    return {
      teamA: aWon ? 100 : 0,
      teamB: aWon ? 0 : 100,
      favourite: aWon ? "teamA" : "teamB",
      confidence: 100,
    };
  }

  const batting = match.innings[match.innings.length - 1];
  const battingTeamId = batting.teamId;
  const isFirstInnings = match.innings.length === 1;
  const wicketsLeft = 10 - batting.wickets;
  const ballsLeft = ballsLeftIn(batting);

  let battingProb = 50;

  if (isFirstInnings) {
    const par = parScore(batting.totalOvers);
    const projected = batting.runs + (ballsLeft * batting.runRate) / 6;
    const diff = projected - par;
    battingProb = clamp(50 + diff * 0.6 + (wicketsLeft - 5) * 2, 15, 85);
  } else {
    const target = chaseTarget(match);
    if (target == null) {
      return { teamA: 50, teamB: 50, favourite: "tie", confidence: 0 };
    }

    const runsNeeded = target - batting.runs;
    if (runsNeeded <= 0) return winAll(battingTeamId, match);
    if (wicketsLeft <= 0 || ballsLeft <= 0) return winAll(otherTeam(battingTeamId, match), match);

    const requiredRR = (runsNeeded / ballsLeft) * 6;
    const rrDelta = batting.runRate - requiredRR;

    battingProb = 50 + rrDelta * 8 + (wicketsLeft - 5) * 4;

    const recent = match.recentBalls?.slice(-12) ?? [];
    const recentRuns = recent.reduce((s, b) => s + (b === "W" ? -8 : Number(b) || 0), 0);
    battingProb += (recentRuns - 8) * 0.8;

    battingProb = clamp(battingProb, 2, 98);
  }

  const bowlingProb = 100 - battingProb;
  const aIsBatting = battingTeamId === match.teamA.id;
  const teamA = Math.round(aIsBatting ? battingProb : bowlingProb);
  const teamB = 100 - teamA;
  return {
    teamA,
    teamB,
    favourite: teamA === teamB ? "tie" : teamA > teamB ? "teamA" : "teamB",
    confidence: Math.round(Math.abs(teamA - 50) * 2),
  };
}

function winAll(teamId: string, match: Match): WinProbability {
  const a = teamId === match.teamA.id ? 100 : 0;
  return { teamA: a, teamB: 100 - a, favourite: a > 50 ? "teamA" : "teamB", confidence: 100 };
}

function otherTeam(teamId: string, match: Match) {
  return teamId === match.teamA.id ? match.teamB.id : match.teamA.id;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function snapshotInningsAtOver(batting: InningsScore, over: number): InningsScore {
  const progress = batting.overs > 0 ? over / batting.overs : 0;
  const runs = Math.round(batting.runs * progress);
  const wickets = Math.min(10, Math.floor(batting.wickets * progress));
  const runRate = over > 0 ? Number((runs / over).toFixed(2)) : 0;
  return { ...batting, runs, wickets, overs: over, runRate };
}

/** Over-by-over win-probability tilt (synthetic when ball-by-ball data is unavailable). */
export function calculateMomentum(match: Match): MomentumPoint[] {
  if (match.innings.length === 0) return [];

  const batting = match.innings[match.innings.length - 1];
  const maxOver = Math.max(1, Math.ceil(batting.overs));
  const prior = match.innings.slice(0, -1);
  const points: MomentumPoint[] = [];

  for (let over = 1; over <= maxOver; over++) {
    const snap = snapshotInningsAtOver(batting, over);
    const innings = [...prior, snap];
    const snapMatch: Match = { ...match, innings, status: "live" };
    const wp = winProbabilityAt(snapMatch, true);
    points.push({ over, teamA: wp.teamA, teamB: wp.teamB });
  }

  return points;
}

export type PressureLevel = "low" | "medium" | "high" | "extreme";

export function calculatePressure(match: Match): { level: PressureLevel; value: number; reason: string } {
  if (match.status !== "live" || match.innings.length === 0) {
    return { level: "low", value: 20, reason: "Match not in play" };
  }

  const batting = match.innings[match.innings.length - 1];
  const wicketsLeft = 10 - batting.wickets;
  const ballsLeft = ballsLeftIn(batting);

  if (match.innings.length < 2) {
    const par = parScore(batting.totalOvers);
    const projected = projectedScore(batting);
    const belowPar = Math.max(0, par - projected);
    const overProgress = batting.overs / batting.totalOvers;
    let value = 25 + (10 - wicketsLeft) * 4 + belowPar * 0.12 + overProgress * 20;
    if (ballsLeft <= 12 && projected < par) value += 15;
    value = clamp(value, 0, 100);
    const reason =
      belowPar > 25 ? "Below par — wickets falling" : overProgress > 0.75 ? "Death overs approaching" : "First innings — building total";
    return { level: levelFor(value), value, reason };
  }

  const target = chaseTarget(match);
  if (target == null) {
    return { level: "low", value: 20, reason: "Target not yet set" };
  }

  const runsNeeded = Math.max(0, target - batting.runs);
  if (runsNeeded <= 0) {
    return { level: "low", value: 15, reason: "Target reached" };
  }

  const ballsRemaining = Math.max(1, ballsLeft);
  const reqRR = (runsNeeded / ballsRemaining) * 6;
  const rrGap = reqRR - batting.runRate;
  let value = 40 + rrGap * 6 + (10 - wicketsLeft) * 4;
  if (ballsRemaining <= 12) value += 10;
  if (ballsRemaining <= 6) value += 10;
  value = clamp(value, 0, 100);

  const reason =
    rrGap > 4 ? "Asking rate climbing fast" : rrGap > 1.5 ? "Chase tightening" : "Chase under control";
  return { level: levelFor(value), value, reason };
}

function levelFor(v: number): PressureLevel {
  if (v < 30) return "low";
  if (v < 60) return "medium";
  if (v < 85) return "high";
  return "extreme";
}

export function calculatePartnershipImpact(match: Match) {
  const batting = match.innings[match.innings.length - 1];
  if (!batting) return { runs: 0, balls: 0, rr: 0, percent: 0 };
  const p = batting.partnerships[batting.partnerships.length - 1];
  if (!p) return { runs: 0, balls: 0, rr: 0, percent: 0 };
  const rr = p.balls > 0 ? (p.runs / p.balls) * 6 : 0;
  const percent = batting.runs > 0 ? Math.round((p.runs / batting.runs) * 100) : 0;
  return { runs: p.runs, balls: p.balls, rr: Number(rr.toFixed(2)), percent };
}

/** Over-by-over run rate curves for the current innings. */
export function buildRunRateHistory(match: Match): RunRatePoint[] {
  if (match.innings.length === 0) return [];

  const batting = match.innings[match.innings.length - 1];
  const target = chaseTarget(match);
  const maxOver = Math.max(1, Math.ceil(batting.overs));
  const points: RunRatePoint[] = [];

  for (let over = 1; over <= maxOver; over++) {
    const progress = batting.overs > 0 ? over / batting.overs : 0;
    const runs = Math.round(batting.runs * progress);
    const current = over > 0 ? Number((runs / over).toFixed(2)) : 0;

    let required: number | null = null;
    if (target != null && match.innings.length >= 2) {
      const runsNeeded = target - runs;
      const ballsRemaining = batting.totalOvers * 6 - over * 6;
      if (ballsRemaining > 0 && runsNeeded > 0) {
        required = Number(((runsNeeded / ballsRemaining) * 6).toFixed(2));
      }
    }

    const ballsRemaining = batting.totalOvers * 6 - over * 6;
    const projectedFinal = runs + (ballsRemaining * current) / 6;
    const projected = Number((projectedFinal / batting.totalOvers).toFixed(2));

    points.push({ over, current, required, projected });
  }

  return points;
}

export function requiredRunRate(match: Match): number | null {
  if (match.innings.length < 2) return null;
  const target = chaseTarget(match);
  if (target == null) return null;

  const b = match.innings[match.innings.length - 1];
  const runsNeeded = target - b.runs;
  const ballsLeft = ballsLeftIn(b);
  if (ballsLeft <= 0 || runsNeeded <= 0) return null;
  return Number(((runsNeeded / ballsLeft) * 6).toFixed(2));
}

export function turningPoint(match: Match): string {
  const wickets = match.innings.flatMap((i) => i.fow);
  if (wickets.length === 0) return "Early in the innings";
  const last = wickets[wickets.length - 1];
  return `Fall of ${last.player} at ${last.runs}/${last.wicket} (${last.over} ov)`;
}

export function projectedScore(innings: InningsScore): number {
  const ballsLeft = ballsLeftIn(innings);
  return Math.round(innings.runs + (ballsLeft * innings.runRate) / 6);
}
