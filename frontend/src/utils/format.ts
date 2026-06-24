export function formatOvers(overs: number): string {
  const o = Math.floor(overs);
  const b = Math.round((overs - o) * 10);
  return `${o}.${b}`;
}

export function formatScore(runs: number, wickets: number): string {
  return `${runs}/${wickets}`;
}

export function timeFromNow(iso: string): string {
  const diff = new Date(iso).getTime() - Date.now();
  const abs = Math.abs(diff);
  const m = Math.round(abs / 60000);
  const h = Math.round(abs / 3600000);
  const d = Math.round(abs / 86400000);
  const sign = diff < 0 ? "ago" : "from now";
  if (m < 60) return `${m}m ${sign}`;
  if (h < 24) return `${h}h ${sign}`;
  return `${d}d ${sign}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "TBD";
  return d.toLocaleString(undefined, {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "TBD";
  return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

export function formatTimeShort(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}