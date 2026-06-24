import type { Match } from "@/types/cricket";
import { StatTile } from "@/components/StatTile";
import { formatOvers } from "@/utils/format";
import { requiredRunRate, calculatePartnershipImpact } from "@/utils/analytics";

export function LiveTab({ match }: { match: Match }) {
  const innings = match.innings.at(-1);
  if (!innings) {
    return <div className="glass rounded-2xl p-8 text-center text-muted-foreground">Match has not started.</div>;
  }
  const team = innings.teamId === match.teamA.id ? match.teamA : match.teamB;
  const reqRR = requiredRunRate(match);
  const onStrike = innings.batters.find((b) => b.onStrike && !b.out);
  const partner = innings.batters.find((b) => !b.onStrike && !b.out);
  const bowler = innings.bowlers.find((b) => b.bowling);
  const partnership = calculatePartnershipImpact(match);

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{team.short} batting</p>
            <p className="mt-1 text-5xl font-bold tabular-nums">
              {innings.runs}<span className="text-3xl text-muted-foreground">/{innings.wickets}</span>
            </p>
            <p className="text-sm text-muted-foreground">({formatOvers(innings.overs)} / {innings.totalOvers} ov)</p>
          </div>
          <div className="text-right">
            {match.target && (
              <p className="text-sm">
                Target <b className="text-accent">{match.target}</b>
                <span className="ml-2 text-muted-foreground">
                  Need {Math.max(0, match.target - innings.runs)} from{" "}
                  {Math.max(0, innings.totalOvers * 6 - Math.round(innings.overs * 6))} balls
                </span>
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">{match.toss}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Current RR" value={innings.runRate.toFixed(2)} accent="oklch(0.85 0.22 135)" />
        <StatTile label="Required RR" value={reqRR != null ? reqRR.toFixed(2) : "—"} accent="oklch(0.7 0.22 25)" />
        <StatTile label="Partnership" value={`${partnership.runs} (${partnership.balls})`} hint={`${partnership.percent}% of total`} />
        <StatTile label="Wickets in hand" value={10 - innings.wickets} hint={`${innings.extras} extras`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Batters</h3>
          <div className="space-y-2">
            {[onStrike, partner].filter(Boolean).map((b) => (
              <div key={b!.name} className="flex items-center justify-between text-sm">
                <span className="font-medium">
                  {b!.name}{b!.onStrike && <span className="ml-1 text-primary">*</span>}
                </span>
                <span className="tabular-nums text-muted-foreground">
                  <b className="text-foreground">{b!.runs}</b> ({b!.balls}) · SR {b!.strikeRate.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bowler</h3>
          {bowler ? (
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{bowler.name}</span>
              <span className="tabular-nums text-muted-foreground">
                {bowler.overs}-{bowler.maidens}-<b className="text-foreground">{bowler.runs}</b>-{bowler.wickets} · Econ {bowler.economy.toFixed(2)}
              </span>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Awaiting next over</p>
          )}
        </div>
      </div>

      <div className="glass rounded-2xl p-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent balls</h3>
        <div className="flex flex-wrap gap-2">
          {(match.recentBalls ?? []).map((b, i) => {
            const isW = b === "W";
            const isSix = b === "6";
            const isFour = b === "4";
            return (
              <span
                key={i}
                className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold tabular-nums"
                style={{
                  background: isW
                    ? "oklch(0.65 0.25 20)"
                    : isSix
                    ? "oklch(0.85 0.22 135 / 0.25)"
                    : isFour
                    ? "oklch(0.7 0.2 250 / 0.25)"
                    : "rgba(255,255,255,0.05)",
                  color: isW ? "white" : isSix ? "oklch(0.85 0.22 135)" : isFour ? "oklch(0.7 0.2 250)" : "inherit",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {b}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}