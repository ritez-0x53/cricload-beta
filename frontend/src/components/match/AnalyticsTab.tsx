import type { Match } from "@/types/cricket";
import { MomentumChart } from "@/charts/MomentumChart";
import { RunRateChart } from "@/charts/RunRateChart";
import { WinProbChart } from "@/charts/WinProbChart";
import { PressureMeter } from "@/components/PressureMeter";
import {
  calculatePartnershipImpact,
  calculateWinProbability,
  turningPoint,
} from "@/utils/analytics";
import { Trophy, Flame, TrendingUp } from "lucide-react";

export function AnalyticsTab({ match }: { match: Match }) {
  const wp = calculateWinProbability(match);
  const partnership = calculatePartnershipImpact(match);
  const favTeam = wp.favourite === "teamA" ? match.teamA : wp.favourite === "teamB" ? match.teamB : null;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="glass rounded-2xl p-5">
          <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5" /> Win probability
          </h3>
          <WinProbChart match={match} />
        </section>
        <section className="glass rounded-2xl p-5">
          <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Flame className="h-3.5 w-3.5" /> Pressure meter
          </h3>
          <PressureMeter match={match} />
        </section>
        <section className="glass rounded-2xl p-5">
          <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Trophy className="h-3.5 w-3.5" /> Match prediction
          </h3>
          {favTeam ? (
            <div className="space-y-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Likely winner</p>
                <p className="text-2xl font-bold" style={{ color: favTeam.color }}>{favTeam.name}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Confidence</p>
                <p className="text-xl font-semibold tabular-nums">{wp.confidence}%</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Turning point</p>
                <p className="text-sm">{turningPoint(match)}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Toss to be made.</p>
          )}
        </section>
      </div>

      <section className="glass rounded-2xl p-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Momentum (over-by-over)</h3>
        <MomentumChart match={match} />
      </section>

      <section className="glass rounded-2xl p-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Run rate — current vs required</h3>
        <RunRateChart match={match} />
      </section>

      <section className="glass rounded-2xl p-5">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Partnership impact</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Runs</p>
            <p className="text-2xl font-bold tabular-nums">{partnership.runs}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Balls</p>
            <p className="text-2xl font-bold tabular-nums">{partnership.balls}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">% of innings</p>
            <p className="text-2xl font-bold tabular-nums">{partnership.percent}%</p>
          </div>
        </div>
      </section>
    </div>
  );
}