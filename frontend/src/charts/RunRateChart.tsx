import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Match } from "@/types/cricket";
import { buildRunRateHistory } from "@/utils/analytics";

export function RunRateChart({ match }: { match: Match }) {
  const data = buildRunRateHistory(match);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="over" stroke="rgba(255,255,255,0.4)" fontSize={11} />
        <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
        <Tooltip
          contentStyle={{
            background: "rgba(20,24,40,0.95)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 12,
            color: "white",
          }}
        />
        <Line type="monotone" dataKey="current" stroke="oklch(0.85 0.22 135)" strokeWidth={2.5} dot={false} name="Current RR" />
        <Line type="monotone" dataKey="required" stroke="oklch(0.7 0.22 25)" strokeWidth={2.5} strokeDasharray="4 4" dot={false} name="Required RR" />
        <Line type="monotone" dataKey="projected" stroke="oklch(0.7 0.2 250)" strokeWidth={2} dot={false} name="Projected" />
      </LineChart>
    </ResponsiveContainer>
  );
}