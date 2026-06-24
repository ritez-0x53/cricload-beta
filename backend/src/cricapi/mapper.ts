import type { Match, MatchStatus, Team, InningsScore } from "../types/cricket";
import type { CricApiMatch, CricApiTeamInfo } from "./types";

const TEAM_COLORS = [
  "#0ea5e9",
  "#f59e0b",
  "#22c55e",
  "#ef4444",
  "#a855f7",
  "#14b8a6",
];

function colorFor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return TEAM_COLORS[h % TEAM_COLORS.length];
}

function initialsOf(name: string): string {
  return name
    .replace(/women/i, "W")
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

function makeTeam(name: string, info?: CricApiTeamInfo): Team {
  const short = info?.shortname || initialsOf(name);

  return {
    id: short || name,
    name,
    short,
    color: colorFor(name),
    logo: info?.img || "🏏",
  };
}

function totalOversFor(matchType?: string): number {
  const t = (matchType || "").toLowerCase();

  if (t.includes("t10")) return 10;
  if (t.includes("t20")) return 20;
  if (t.includes("odi") || t.includes("50")) return 50;
  if (t.includes("test") || t.includes("first")) return 90;
  if (t.includes("hundred")) return 16.4;

  return 20;
}

// function deriveStatus(raw: CricApiMatch): MatchStatus {
//   const statusText = (raw.status ?? "").toLowerCase();

//   // Completed matches
//   if (
//     raw.matchEnded ||
//     statusText.includes("won by") ||
//     statusText.includes("match drawn") ||
//     statusText.includes("drawn") ||
//     statusText.includes("tied") ||
//     statusText.includes("abandoned") ||
//     statusText.includes("no result")
//   ) {
//     return "completed";
//   }

//   // Live matches
//   if (
//     raw.matchStarted ||
//     statusText.includes("day 1") ||
//     statusText.includes("day 2") ||
//     statusText.includes("day 3") ||
//     statusText.includes("day 4") ||
//     statusText.includes("day 5") ||
//     statusText.includes("stumps") ||
//     statusText.includes("tea") ||
//     statusText.includes("lunch") ||
//     statusText.includes("innings break")
//   ) {
//     return "live";
//   }

//   return "upcoming";
// }

function deriveStatus(raw: CricApiMatch): MatchStatus {
  const statusText = (raw.status ?? "").toLowerCase();
  const ms = (raw.ms ?? "").toLowerCase();

  // Use CricAPI state if available
  if (ms === "result") {
    return "completed";
  }

  if (ms === "live") {
    return "live";
  }

  if (ms === "fixture") {
    return "upcoming";
  }

  // Fallbacks
  if (
    raw.matchEnded ||
    statusText.includes("won by") ||
    statusText.includes("drawn") ||
    statusText.includes("tied") ||
    statusText.includes("abandoned") ||
    statusText.includes("no result")
  ) {
    return "completed";
  }

  if (raw.matchStarted) {
    return "live";
  }

  return "upcoming";
}


function buildInnings(raw: CricApiMatch): InningsScore[] {
  const totalOvers = totalOversFor(raw.matchType);
  const teams = raw.teams ?? [];

  return (raw.score ?? []).map((s): InningsScore => {
    const owner =
      teams.find((t) =>
        s.inning?.toLowerCase().startsWith(t.toLowerCase())
      ) ??
      teams[0] ??
      "";

    const teamInfo = raw.teamInfo?.find((t) => t.name === owner);

    const teamId =
      teamInfo?.shortname ||
      initialsOf(owner) ||
      owner;

    const runRate =
      s.o > 0
        ? Number((s.r / s.o).toFixed(2))
        : 0;

    return {
      teamId,
      runs: s.r ?? 0,
      wickets: s.w ?? 0,
      overs: Number((s.o ?? 0).toFixed(1)),
      totalOvers,
      runRate,
      extras: 0,
      batters: [],
      bowlers: [],
      fow: [],
      partnerships: [],
    };
  });
}

export function mapCricApiMatch(raw: CricApiMatch): Match | null {
  const teams = raw.teams ?? [];

  if (teams.length < 2) return null;

  const teamA = makeTeam(
    teams[0],
    raw.teamInfo?.find((t) => t.name === teams[0])
  );

  const teamB = makeTeam(
    teams[1],
    raw.teamInfo?.find((t) => t.name === teams[1])
  );

  const status = deriveStatus(raw);
  const innings = buildInnings(raw);
  const last = innings.at(-1);
  const target = innings.length >= 2 ? innings[0].runs + 1 : undefined;

  return {
    id: raw.id,
    series:
      raw.name?.split(",").pop()?.trim() ||
      raw.matchType?.toUpperCase() ||
      "Match",

    matchType: raw.matchType?.toUpperCase(),

    status,

    venue: raw.venue || "TBD",

    startTime:
      raw.dateTimeGMT ||
      raw.date ||
      new Date().toISOString(),

    result: status === "completed" ? raw.status : undefined,

    toss: status !== "completed" ? raw.status : undefined,

    teamA,
    teamB,

    innings,

    battingTeamId: last?.teamId,

    currentBall: last
      ? Math.round(last.overs * 6)
      : undefined,

    target,

    recentBalls: [],

    commentary: [],

    momentum: [],

    runRateHistory: [],
  };
}

export function mapCricApiMatches(
  list: CricApiMatch[]
): Match[] {
  return list
    .map(mapCricApiMatch)
    .filter((m): m is Match => m !== null)
    .filter(
      (m, index, arr) =>
        arr.findIndex((x) => x.id === m.id) === index
    );
}