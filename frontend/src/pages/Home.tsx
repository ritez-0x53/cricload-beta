import { Link } from "react-router-dom";
import { useMatches } from "@/hooks/useMatches";
import { MatchCard } from "@/components/MatchCard";
import { MatchCardSkeleton } from "@/components/MatchCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { StatTile } from "@/components/StatTile";
import { Activity, ArrowRight, BarChart3, Sparkles, Trophy } from "lucide-react";
import type { Match } from "@/types/cricket";

export default function Home() {
  const { data, loading } = useMatches();
  const live = data?.filter((m) => m.status === "live") ?? [];
  const upcoming = data?.filter((m) => m.status === "upcoming") ?? [];
  const completed = data?.filter((m) => m.status === "completed") ?? [];
  const featured = live[0];

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-8 md:p-12">
        <div className="absolute inset-0 opacity-50" style={{ background: "radial-gradient(ellipse at top right, oklch(0.85 0.22 135 / 0.25), transparent 60%)" }} />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="h-3 w-3" /> Real-time analytics
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">
            Cricket, <span className="text-gradient-primary">decoded</span> ball-by-ball.
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground md:text-lg">
            Live scores, win probability, momentum and pressure — built for fans who want the story behind the scoreboard.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/live" className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-105">
              Watch live <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/analytics" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold backdrop-blur transition-colors hover:bg-white/10">
              Explore analytics
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Live now" value={live.length} accent="oklch(0.68 0.24 25)" hint="Matches in play" />
        <StatTile label="Upcoming" value={upcoming.length} hint="Scheduled today/soon" />
        <StatTile label="Completed" value={completed.length} hint="Recent results" />
        <StatTile label="Analytics" value="6+" hint="Widgets per match" />
      </section>

      {featured && (
        <section>
          <SectionHeader title="Featured match" icon={Trophy} />
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <MatchCard match={featured} />
            </div>
            <div className="space-y-3">
              <StatTile label="Venue" value={<span className="text-sm">{featured.venue}</span>} />
              <StatTile label="Series" value={<span className="text-sm">{featured.series}</span>} />
              <StatTile label="Toss" value={<span className="text-xs">{featured.toss ?? "—"}</span>} />
            </div>
          </div>
        </section>
      )}

      <section>
        <SectionHeader title="Live matches" icon={Activity} link="/live" />
        {loading ? (
          <div className="-mx-4 flex gap-4 overflow-x-auto px-4 scrollbar-hide">
            {[0, 1, 2].map((i) => (
              <div key={i} className="w-[320px] flex-shrink-0"><MatchCardSkeleton /></div>
            ))}
          </div>
        ) : live.length === 0 ? (
          <EmptyState title="No live matches right now" description="Check back soon or browse upcoming fixtures." />
        ) : (
          <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide snap-x snap-mandatory">
            {live.map((m) => (
              <div key={m.id} className="w-[320px] flex-shrink-0 snap-start">
                <MatchCard match={m} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeader title="Upcoming" icon={Activity} link="/upcoming" />
        <Grid items={upcoming} loading={loading} empty="No upcoming matches scheduled." />
      </section>

      <section>
        <SectionHeader title="Recent results" icon={Trophy} link="/completed" />
        <Grid items={completed} loading={loading} empty="No completed matches." />
      </section>

      <section>
        <SectionHeader title="Analytics preview" icon={BarChart3} link="/analytics" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { t: "Win probability", d: "Live model from RR, wickets & momentum." },
            { t: "Momentum graph", d: "Track over-by-over shifts." },
            { t: "Pressure meter", d: "Quantified chase pressure." },
          ].map((x) => (
            <div key={x.t} className="glass rounded-2xl p-6">
              <BarChart3 className="mb-3 h-6 w-6 text-primary" />
              <h3 className="font-semibold">{x.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{x.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ title, icon: Icon, link }: { title: string; icon: React.ComponentType<{ className?: string }>; link?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Icon className="h-5 w-5 text-primary" />
        {title}
      </h2>
      {link && (
        <Link to={link} className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary">
          View all →
        </Link>
      )}
    </div>
  );
}

function Grid({ items, loading, empty }: { items: Match[]; loading: boolean; empty: string }) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <MatchCardSkeleton key={i} />)}
      </div>
    );
  }
  if (items.length === 0) return <EmptyState title={empty} />;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m) => <MatchCard key={m.id} match={m} />)}
    </div>
  );
}