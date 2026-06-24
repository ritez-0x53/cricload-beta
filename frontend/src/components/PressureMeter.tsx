import type { Match } from "@/types/cricket";
import { calculatePressure } from "@/utils/analytics";

const labels = { low: "Low", medium: "Medium", high: "High", extreme: "Extreme" } as const;
const colors = {
  low: "oklch(0.85 0.22 135)",
  medium: "oklch(0.82 0.18 80)",
  high: "oklch(0.72 0.22 40)",
  extreme: "oklch(0.65 0.25 20)",
} as const;

export function PressureMeter({ match }: { match: Match }) {
  const { level, value, reason } = calculatePressure(match);
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <span className="text-3xl font-bold" style={{ color: colors[level] }}>{labels[level]}</span>
        <span className="tabular-nums text-sm text-muted-foreground">{Math.round(value)}/100</span>
      </div>
      <div className="relative h-2 overflow-hidden rounded-full bg-white/10">
        <div className="absolute inset-y-0 left-0 transition-all duration-700" style={{ width: `${value}%`, background: colors[level] }} />
      </div>
      <p className="text-xs text-muted-foreground">{reason}</p>
    </div>
  );
}