import { Link } from "react-router-dom";
import type { Match } from "@/types/cricket";
import { TeamLogo } from "./TeamLogo";
import { StatusBadge } from "./StatusBadge";
import { WinProbBar } from "./WinProbBar";
import { formatOvers, formatScore, timeFromNow, formatDateShort, formatTimeShort } from "@/utils/format";
import { requiredRunRate } from "@/utils/analytics";
import { Calendar, Clock, MapPin, Trophy } from "lucide-react";

export function MatchCard({ match }: { match: Match }) {
  const i1 = match.innings[0];
  const i2 = match.innings[1];
  const reqRR = requiredRunRate(match);
  const current = match.innings.at(-1);

  return (
    <Link
      to={`/match/${match.id}`}
      className="glass glass-hover group block rounded-2xl p-5 animate-fade-in"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="min-w-0 flex-1 pr-2">
          <p className="truncate text-xs font-medium text-muted-foreground">{match.series}</p>
          {match.matchType && (
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary/80">
              {match.matchType}
            </p>
          )}
        </div>
        <StatusBadge status={match.status} />
      </div>

      <div className="space-y-2.5">
        <TeamRow
          team={match.teamA}
          score={i1?.teamId === match.teamA.id ? i1 : i2?.teamId === match.teamA.id ? i2 : undefined}
          batting={current?.teamId === match.teamA.id && match.status === "live"}
        />
        <TeamRow
          team={match.teamB}
          score={i1?.teamId === match.teamB.id ? i1 : i2?.teamId === match.teamB.id ? i2 : undefined}
          batting={current?.teamId === match.teamB.id && match.status === "live"}
        />
      </div>

      <div className="mt-4 flex items-center justify-between text-xs">
        {match.status === "live" && current && (
          <>
            <span className="text-muted-foreground">CRR <b className="text-foreground">{current.runRate}</b></span>
            {reqRR != null && (
              <span className="text-muted-foreground">RRR <b className="text-accent">{reqRR}</b></span>
            )}
          </>
        )}
        {match.status === "upcoming" && (
          <span className="text-upcoming font-medium">Starts {timeFromNow(match.startTime)}</span>
        )}
        {match.status === "completed" && match.result && (
          <span className="truncate font-medium text-primary">{match.result}</span>
        )}
      </div>

      {match.status === "live" && (
        <div className="mt-3">
          <WinProbBar match={match} compact />
        </div>
      )}

      <div className="mt-4 space-y-1.5 border-t border-white/5 pt-3 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3 w-3 shrink-0" />
          <span className="truncate">{formatDateShort(match.startTime)}</span>
          <Clock className="ml-2 h-3 w-3 shrink-0" />
          <span className="truncate">{formatTimeShort(match.startTime)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{match.venue}</span>
        </div>
        {match.toss && match.status !== "completed" && (
          <div className="flex items-center gap-1.5">
            <Trophy className="h-3 w-3 shrink-0" />
            <span className="truncate">{match.toss}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

function TeamRow({
  team,
  score,
  batting,
}: {
  team: import("@/types/cricket").Team;
  score?: import("@/types/cricket").InningsScore;
  batting?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <TeamLogo team={team} size={36} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate font-semibold text-foreground">{team.short}</span>
            {batting && <span className="live-dot" />}
          </div>
          <p className="truncate text-[11px] text-muted-foreground">{team.name}</p>
        </div>
      </div>
      <div className="text-right tabular-nums">
        {score ? (
          <>
            <div className="text-lg font-bold leading-none">{formatScore(score.runs, score.wickets)}</div>
            <div className="text-[11px] text-muted-foreground">({formatOvers(score.overs)} ov)</div>
          </>
        ) : (
          <span className="text-xs text-muted-foreground">Yet to bat</span>
        )}
      </div>
    </div>
  );
}