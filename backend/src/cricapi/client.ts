import type { CricApiEnvelope } from "./types.js";

const BASE = "https://api.cricapi.com/v1";

type CacheEntry<T = unknown> = { at: number; value: T };
const cache = new Map<string, CacheEntry>();

function getCached<T>(key: string, ttlMs: number): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.at > ttlMs) {
    cache.delete(key);
    return null;
  }
  return entry.value as T;
}
function setCached<T>(key: string, value: T) {
  cache.set(key, { at: Date.now(), value });
}

export async function cricApi<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  ttlMs = 15_000,
): Promise<T> {
  const apikey = process.env.CRICAPI_KEY?.trim();
  if (!apikey) throw new Error("CRICAPI_KEY is not configured");

  const search = new URLSearchParams({ apikey });
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") search.set(k, String(v));
  }

  const url = `${BASE}${path}?${search.toString()}`;
  const cacheKey = `${path}?${search.toString().replace(`apikey=${apikey}`, "apikey=*")}`;

  const cached = getCached<T>(cacheKey, ttlMs);
  if (cached !== null) return cached;

  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`CricAPI ${res.status} ${res.statusText}`);
  const json = (await res.json()) as CricApiEnvelope<T> & { reason?: string };
  if (json.status === "failure") {
    throw new Error(`CricAPI failure on ${path}: ${json.reason ?? "no reason provided"}`);
  }
  if (json.data === undefined) throw new Error(`CricAPI ${path} returned no data`);
  setCached(cacheKey, json.data);
  return json.data;
}
