import type { MatchStatus } from "@/types/cricket";

export function StatusBadge({ status }: { status: MatchStatus }) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-live px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
        <span className="live-dot" /> Live
      </span>
    );
  }
  if (status === "upcoming") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-upcoming/40 bg-upcoming/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-upcoming">
        Upcoming
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
      Completed
    </span>
  );
}