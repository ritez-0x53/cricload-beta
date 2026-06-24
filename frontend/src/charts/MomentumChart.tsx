import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { Match } from "@/types/cricket";
import { calculateMomentum } from "@/utils/analytics";

export function MomentumChart({ match }: { match: Match }) {
  const data = calculateMomentum(match);

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart
        data={data}
        margin={{
          top: 10,
          right: 10,
          left: -20,
          bottom: 0,
        }}
      >
        <defs>
          <linearGradient id="momA" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={match.teamA.color}
              stopOpacity={0.6}
            />
            <stop
              offset="100%"
              stopColor={match.teamA.color}
              stopOpacity={0}
            />
          </linearGradient>

          <linearGradient id="momB" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={match.teamB.color}
              stopOpacity={0.6}
            />
            <stop
              offset="100%"
              stopColor={match.teamB.color}
              stopOpacity={0}
            />
          </linearGradient>
        </defs>

        <CartesianGrid
          stroke="rgba(255,255,255,0.06)"
          vertical={false}
        />

        <XAxis
          dataKey="over"
          stroke="rgba(255,255,255,0.4)"
          fontSize={11}
        />

        <YAxis
          stroke="rgba(255,255,255,0.4)"
          fontSize={11}
          domain={["auto", "auto"]}
        />

        <Tooltip
          labelFormatter={(value) => `Over ${value}`}
          contentStyle={{
            background: "rgba(20,24,40,0.95)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 12,
            color: "white",
          }}
        />

        <Area
          type="monotone"
          dataKey="teamA"
          stroke={match.teamA.color}
          fill="url(#momA)"
          strokeWidth={2}
          name={match.teamA.short}
        />

        <Area
          type="monotone"
          dataKey="teamB"
          stroke={match.teamB.color}
          fill="url(#momB)"
          strokeWidth={2}
          name={match.teamB.short}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}