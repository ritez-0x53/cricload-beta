import type { Match, CommentaryItem } from "@/types/cricket";

export function CommentaryTab({ match }: { match: Match }) {
  if (match.commentary.length === 0) {
    return <div className="glass rounded-2xl p-8 text-center text-muted-foreground">No commentary available.</div>;
  }
  const grouped = match.commentary.reduce<Record<number, CommentaryItem[]>>((acc, c) => {
    (acc[c.over] ??= []).push(c);
    return acc;
  }, {});
  const overs = Object.keys(grouped).map(Number).sort((a, b) => b - a);

  return (
    <div className="space-y-4">
      {overs.map((over) => (
        <div key={over} className="glass overflow-hidden rounded-2xl">
          <div className="border-b border-white/5 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Over {over}
          </div>
          <div className="divide-y divide-white/5">
            {grouped[over].map((c) => (
              <CommentaryRow key={c.id} item={c} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CommentaryRow({ item }: { item: CommentaryItem }) {
  const accent =
    item.type === "wicket"
      ? "bg-destructive/20 text-destructive-foreground border-destructive/40"
      : item.type === "six"
      ? "bg-primary/20 text-primary border-primary/40"
      : item.type === "boundary"
      ? "bg-chart-2/20 text-chart-2 border-chart-2/40"
      : "bg-white/5 text-muted-foreground border-white/10";

  return (
    <div className="flex items-start gap-3 p-4">
      <span className="flex-shrink-0 text-xs font-mono tabular-nums text-muted-foreground">
        {item.over}.{item.ball}
      </span>
      <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums ${accent}`}>
        {item.type === "wicket" ? "W" : item.runs}
      </span>
      <p className="text-sm leading-relaxed">{item.text}</p>
    </div>
  );
}