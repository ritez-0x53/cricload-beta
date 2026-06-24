import type { Team } from "@/types/cricket";
import { useState } from "react";

export function TeamLogo({
  team,
  size = 40,
}: {
  team: Team;
  size?: number;
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      aria-label={team.name}
      className="flex items-center justify-center overflow-hidden rounded-full font-bold tracking-tight text-white shadow-md ring-2 ring-white/10"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.32,
        background: `linear-gradient(
          135deg,
          ${team.color},
          color-mix(in oklab, ${team.color} 60%, black)
        )`,
      }}
    >
      {team.logo && !imageError ? (
        <img
          src={team.logo}
          alt={team.name}
          width={size}
          height={size}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <span>{team.short}</span>
      )}
    </div>
  );
}