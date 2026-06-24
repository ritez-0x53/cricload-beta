import type { Match, MatchStatus } from "@/types/cricket";

/**
 * Talks to the same-origin CricAPI proxy routes under /api/public/cric/*.
 * The CRICAPI_KEY is held server-side and never exposed to the browser.
 */
const BASE = "/api/public/cric";

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Request failed (${res.status}): ${body || res.statusText}`);
  }
  return (await res.json()) as T;
}

export const matchService = {
  list: (status?: MatchStatus): Promise<Match[]> =>
    http<Match[]>(`/matches${status ? `?status=${status}` : ""}`),
  get: (id: string): Promise<Match | undefined> =>
    http<Match>(`/match/${encodeURIComponent(id)}`),
  commentary: async (id: string) => (await matchService.get(id))?.commentary ?? [],
  analytics: (id: string) => matchService.get(id),
};