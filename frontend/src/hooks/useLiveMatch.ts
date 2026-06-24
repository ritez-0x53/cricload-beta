import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Match } from "@/types/cricket";
import { matchService } from "@/services/matchService";

const POLL_INTERVAL_MS = 20_000;

export function useLiveMatch(initial: Match | null) {
  const [match, setMatch] = useState<Match | null>(initial);

  useEffect(() => {
    setMatch(initial);
    if (!initial || initial.status !== "live") return;
    let prevRuns = initial.innings.at(-1)?.runs ?? 0;
    let prevWkts = initial.innings.at(-1)?.wickets ?? 0;
    let cancelled = false;

    const onUpdate = (next: Match) => {
      const innings = next.innings.at(-1);
      if (innings) {
        const delta = innings.runs - prevRuns;
        if (innings.wickets > prevWkts) {
          toast.error("WICKET!", { description: `${next.battingTeamId} ${innings.runs}/${innings.wickets}` });
        } else if (delta >= 6) {
          toast.success("SIX!", { description: `${innings.runs}/${innings.wickets} (${innings.overs} ov)` });
        } else if (delta >= 4) {
          toast("FOUR", { description: `${innings.runs}/${innings.wickets} (${innings.overs} ov)` });
        }
        prevRuns = innings.runs;
        prevWkts = innings.wickets;
      }
      setMatch(next);
    };

    // CricAPI doesn't support WebSockets, so we poll the same-origin proxy.
    const poll = async () => {
      try {
        const next = await matchService.get(initial.id);
        if (!cancelled && next) onUpdate(next);
      } catch (err) {
        console.warn("[useLiveMatch] poll failed", err);
      }
    };
    const timer = setInterval(poll, POLL_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") poll();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [initial]);

  return match;
}