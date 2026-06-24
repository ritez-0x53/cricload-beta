import type { Match } from "@/types/cricket";
import { calculateWinProbability } from "@/utils/analytics";

export function WinProbChart({ match }: { match: Match }) {
  const { teamA, teamB } = calculateWinProbability(match);
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{match.teamA.short}</p>
          <p className="text-4xl font-bold tabular-nums" style={{ color: match.teamA.color }}>{teamA}%</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{match.teamB.short}</p>
          <p className="text-4xl font-bold tabular-nums" style={{ color: match.teamB.color }}>{teamB}%</p>
        </div>
      </div>
      <div className="relative h-3 overflow-hidden rounded-full bg-white/10">
        <div className="absolute inset-y-0 left-0 transition-all duration-700" style={{ width: `${teamA}%`, background: match.teamA.color }} />
        <div className="absolute inset-y-0 right-0 transition-all duration-700" style={{ width: `${teamB}%`, background: match.teamB.color }} />
      </div>
    </div>
  );
}