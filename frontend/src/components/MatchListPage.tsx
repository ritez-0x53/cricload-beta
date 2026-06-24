import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useMatches } from "@/hooks/useMatches";
import { MatchCard } from "./MatchCard";
import { MatchCardSkeleton } from "./MatchCardSkeleton";
import { EmptyState } from "./EmptyState";
import type { MatchStatus } from "@/types/cricket";

const STATUSES: { id: MatchStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

export function MatchListPage({
  title,
  description,
  defaultStatus,
}: {
  title: string;
  description?: string;
  defaultStatus?: MatchStatus;
}) {
  const { data, loading } = useMatches();
  const [filter, setFilter] = useState<MatchStatus | "all">(defaultStatus ?? "all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!data) return [];
    return data
      .filter((m) => (filter === "all" ? true : m.status === filter))
      .filter((m) => {
        const q = query.toLowerCase().trim();
        if (!q) return true;
        return (
          m.teamA.name.toLowerCase().includes(q) ||
          m.teamB.name.toLowerCase().includes(q) ||
          m.teamA.short.toLowerCase().includes(q) ||
          m.teamB.short.toLowerCase().includes(q) ||
          m.series.toLowerCase().includes(q) ||
          m.venue.toLowerCase().includes(q)
        );
      });
  }, [data, filter, query]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search teams, venues, series…"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-white/5 p-1 scrollbar-hide">
          {STATUSES.map((s) => (
            <button
              key={s.id}
              onClick={() => setFilter(s.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === s.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => <MatchCardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matches found"
          description={query ? `Nothing matches “${query}”. Try clearing filters.` : "Check back later."}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => <MatchCard key={m.id} match={m} />)}
        </div>
      )}
    </div>
  );
}