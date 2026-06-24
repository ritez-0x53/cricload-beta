import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Trophy,
} from "lucide-react";

import { useMatch } from "@/hooks/useMatches";
import { useLiveMatch } from "@/hooks/useLiveMatch";
import { TeamLogo } from "@/components/TeamLogo";
import { StatusBadge } from "@/components/StatusBadge";
import { LiveTab } from "@/components/match/LiveTab";
import { ScorecardTab } from "@/components/match/ScorecardTab";
import { CommentaryTab } from "@/components/match/CommentaryTab";
import { AnalyticsTab } from "@/components/match/AnalyticsTab";
import { EmptyState } from "@/components/EmptyState";

import type { Team, InningsScore } from "@/types/cricket";

type TabId = "live" | "scorecard" | "commentary" | "analytics";

const TABS: { id: TabId; label: string }[] = [
  { id: "live", label: "Live" },
  { id: "scorecard", label: "Scorecard" },
  { id: "commentary", label: "Commentary" },
  { id: "analytics", label: "Analytics" },
];

export default function MatchDetail() {
  const { id = "" } = useParams<{ id: string }>();

  const { data: base, loading } = useMatch(id);
  const live = useLiveMatch(base);
  const match = live ?? base;

  const [tab, setTab] = useState<TabId>(
    base?.status === "completed" ? "scorecard" : "live"
  );

  if (loading)
    return <div className="glass animate-pulse rounded-2xl p-12" />;

  if (!match)
    return (
      <EmptyState
        title="Match not found"
        description="That match doesn't exist or was removed."
      />
    );

  const currentInnings = match.innings.at(-1);

  return (
    <div className="space-y-6">
      <Link
        to="/live"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to matches
      </Link>

      {/* Match Header */}
      <section className="glass rounded-3xl p-6 md:p-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              {match.series}
            </p>

            {match.matchType && (
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-primary">
                {match.matchType}
              </p>
            )}
          </div>

          <StatusBadge status={match.status} />
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr,auto,1fr] md:items-center">
          <TeamHeadline
            team={match.teamA}
            score={match.innings.find((i) => i.teamId === match.teamA.id)}
            align="left"
          />

          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              VS
            </div>

            {match.result && (
              <div className="mt-2 text-sm font-semibold text-primary">
                {match.result}
              </div>
            )}
          </div>

          <TeamHeadline
            team={match.teamB}
            score={match.innings.find((i) => i.teamId === match.teamB.id)}
            align="right"
          />
        </div>

        {/* Match Info */}
        <div className="mt-6 grid gap-4 border-t border-white/5 pt-5 md:grid-cols-2 lg:grid-cols-4">
          <InfoItem
            icon={<Calendar className="h-4 w-4" />}
            title="Date"
            value={new Date(match.startTime).toLocaleDateString()}
          />

          <InfoItem
            icon={<Clock className="h-4 w-4" />}
            title="Time"
            value={new Date(match.startTime).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          />

          <InfoItem
            icon={<MapPin className="h-4 w-4" />}
            title="Venue"
            value={match.venue}
          />

          <InfoItem
            icon={<Trophy className="h-4 w-4" />}
            title="Toss"
            value={match.toss ?? "Not available"}
          />
        </div>

        {match.status === "live" && currentInnings && (
          <div className="mt-5 rounded-2xl bg-primary/10 p-4">
            <div className="flex flex-wrap gap-x-10 gap-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">
                  Current Innings:
                </span>{" "}
                {currentInnings.inning}
              </div>

              <div>
                <span className="text-muted-foreground">
                  Current Run Rate:
                </span>{" "}
                {currentInnings.runRate}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto rounded-xl bg-white/5 p-1 scrollbar-hide">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.id
                ? "bg-gradient-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="animate-fade-in">
        {tab === "live" && <LiveTab match={match} />}
        {tab === "scorecard" && <ScorecardTab match={match} />}
        {tab === "commentary" && <CommentaryTab match={match} />}
        {tab === "analytics" && <AnalyticsTab match={match} />}
      </div>
    </div>
  );
}

function TeamHeadline({
  team,
  score,
  align,
}: {
  team: Team;
  score?: InningsScore;
  align: "left" | "right";
}) {
  return (
    <div
      className={`flex items-center gap-4 ${
        align === "right" ? "md:flex-row-reverse md:text-right" : ""
      }`}
    >
      <TeamLogo team={team} size={56} />

      <div className={align === "right" ? "md:text-right" : ""}>
        <p className="text-sm text-muted-foreground">{team.short}</p>

        <h2 className="text-lg font-bold leading-tight">{team.name}</h2>

        {score && (
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {score.runs}/{score.wickets}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({score.overs} ov)
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

function InfoItem({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-primary">{icon}</div>

      <div>
        <p className="text-xs text-muted-foreground">{title}</p>

        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}