import { useEffect, useState } from "react";
import type { Match, MatchStatus } from "@/types/cricket";
import { matchService } from "@/services/matchService";

const LIST_POLL_MS = 30_000;

export function useMatches(status?: MatchStatus) {
  const [data, setData] = useState<Match[] | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      matchService
        .list(status)
        .then((res) => alive && setData(res))
        .catch((e) => alive && setError(e));
    load();
    const timer = setInterval(load, LIST_POLL_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [status]);

  return { data, loading: data === null && !error, error };
}

export function useMatch(id: string) {
  const [data, setData] = useState<Match | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let alive = true;
    setData(null);
    matchService
      .get(id)
      .then((m) => alive && setData(m ?? null))
      .catch((e) => alive && setError(e));
    return () => {
      alive = false;
    };
  }, [id]);

  return { data, loading: data === null && !error, error, setData };
}