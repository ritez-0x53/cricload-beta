import type { Match } from "@/types/cricket";
import { calculateWinProbability } from "@/utils/analytics";

export function WinProbBar({ match, compact = false }: { match: Match; compact?: boolean }) {
  const { teamA, teamB } = calculateWinProbability(match);
  return (
    <div className={compact ? "space-y-1" : "space-y-2"}>
      {!compact && (
        <div className="flex justify-between text-xs font-medium text-muted-foreground">
          <span>{match.teamA.short} {teamA}%</span>
          <span>{teamB}% {match.teamB.short}</span>
        </div>
      )}
      <div className="relative h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="absolute inset-y-0 left-0 transition-all duration-700 ease-out"
          style={{ width: `${teamA}%`, background: match.teamA.color }}
        />
        <div
          className="absolute inset-y-0 right-0 transition-all duration-700 ease-out"
          style={{ width: `${teamB}%`, background: match.teamB.color }}
        />
      </div>
    </div>
  );
}