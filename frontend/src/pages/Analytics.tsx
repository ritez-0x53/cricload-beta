import { Link } from "react-router-dom";
import { useMatches } from "@/hooks/useMatches";
import { calculateWinProbability, calculatePressure } from "@/utils/analytics";
import { TeamLogo } from "@/components/TeamLogo";
import { WinProbBar } from "@/components/WinProbBar";
import { MatchCardSkeleton } from "@/components/MatchCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { BarChart3 } from "lucide-react";

export default function Analytics() {
  const { data, loading } = useMatches("live");
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="flex items-center gap-3 text-3xl font-bold md:text-4xl">
          <BarChart3 className="h-7 w-7 text-primary" /> Analytics dashboard
        </h1>
        <p className="text-muted-foreground">Cross-match overview of every live game.</p>
      </header>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[0, 1].map((i) => <MatchCardSkeleton key={i} />)}
        </div>
      ) : !data || data.length === 0 ? (
        <EmptyState title="No live matches" description="Analytics dashboards activate when a match is in play." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.map((m) => {
            const wp = calculateWinProbability(m);
            const p = calculatePressure(m);
            const fav = wp.favourite === "teamA" ? m.teamA : wp.favourite === "teamB" ? m.teamB : null;
            return (
              <Link key={m.id} to={`/match/${m.id}`} className="glass glass-hover rounded-2xl p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <TeamLogo team={m.teamA} size={32} />
                    <span className="text-sm font-bold">{m.teamA.short}</span>
                    <span className="text-xs text-muted-foreground">vs</span>
                    <span className="text-sm font-bold">{m.teamB.short}</span>
                    <TeamLogo team={m.teamB} size={32} />
                  </div>
                  <span className="text-xs text-muted-foreground">{m.series}</span>
                </div>
                <WinProbBar match={m} />
                <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">Favourite</p>
                    <p className="mt-0.5 font-semibold" style={fav ? { color: fav.color } : undefined}>{fav?.short ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Confidence</p>
                    <p className="mt-0.5 font-semibold tabular-nums">{wp.confidence}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Pressure</p>
                    <p className="mt-0.5 font-semibold capitalize">{p.level}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}