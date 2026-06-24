import type { Match } from "@/types/cricket";

export function ScorecardTab({ match }: { match: Match }) {
  if (match.innings.length === 0) {
    return <div className="glass rounded-2xl p-8 text-center text-muted-foreground">No scorecard yet.</div>;
  }
  return (
    <div className="space-y-6">
      {match.innings.map((inn, idx) => {
        const team = inn.teamId === match.teamA.id ? match.teamA : match.teamB;
        return (
          <div key={idx} className="glass overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/5 p-4">
              <h3 className="font-semibold">{team.name} innings</h3>
              <span className="tabular-nums text-lg font-bold">{inn.runs}/{inn.wickets} <span className="text-sm font-normal text-muted-foreground">({inn.overs} ov)</span></span>
            </div>

            {inn.batters.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-white/5 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                      <th className="p-3">Batter</th>
                      <th className="p-3 text-right">R</th>
                      <th className="p-3 text-right">B</th>
                      <th className="p-3 text-right">4s</th>
                      <th className="p-3 text-right">6s</th>
                      <th className="p-3 text-right">SR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inn.batters.map((b) => (
                      <tr key={b.name} className="border-t border-white/5">
                        <td className="p-3">
                          <div className="font-medium">{b.name}{b.onStrike && <span className="ml-1 text-primary">*</span>}</div>
                          {b.out && <div className="text-[11px] text-muted-foreground">{b.out}</div>}
                        </td>
                        <td className="p-3 text-right tabular-nums font-semibold">{b.runs}</td>
                        <td className="p-3 text-right tabular-nums">{b.balls}</td>
                        <td className="p-3 text-right tabular-nums">{b.fours}</td>
                        <td className="p-3 text-right tabular-nums">{b.sixes}</td>
                        <td className="p-3 text-right tabular-nums">{b.strikeRate.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t border-white/5 p-4 text-xs text-muted-foreground">
              <b className="text-foreground">Extras:</b> {inn.extras}
            </div>

            {inn.bowlers.length > 0 && (
              <div className="overflow-x-auto border-t border-white/5">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-white/5 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                      <th className="p-3">Bowler</th>
                      <th className="p-3 text-right">O</th>
                      <th className="p-3 text-right">M</th>
                      <th className="p-3 text-right">R</th>
                      <th className="p-3 text-right">W</th>
                      <th className="p-3 text-right">Econ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inn.bowlers.map((b) => (
                      <tr key={b.name} className="border-t border-white/5">
                        <td className="p-3 font-medium">{b.name}{b.bowling && <span className="ml-1 text-primary">*</span>}</td>
                        <td className="p-3 text-right tabular-nums">{b.overs}</td>
                        <td className="p-3 text-right tabular-nums">{b.maidens}</td>
                        <td className="p-3 text-right tabular-nums">{b.runs}</td>
                        <td className="p-3 text-right tabular-nums font-semibold">{b.wickets}</td>
                        <td className="p-3 text-right tabular-nums">{b.economy.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {inn.fow.length > 0 && (
              <div className="border-t border-white/5 p-4">
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Fall of wickets</h4>
                <div className="flex flex-wrap gap-2 text-xs">
                  {inn.fow.map((w) => (
                    <span key={w.wicket} className="rounded-md bg-white/5 px-2 py-1">
                      {w.runs}/{w.wicket} ({w.player}, {w.over})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {inn.partnerships.length > 0 && (
              <div className="border-t border-white/5 p-4">
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Partnerships</h4>
                <div className="space-y-1 text-xs">
                  {inn.partnerships.map((p, i) => (
                    <div key={i} className="flex justify-between">
                      <span>{p.batters[0]} & {p.batters[1]}</span>
                      <span className="tabular-nums text-muted-foreground">{p.runs} ({p.balls})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}