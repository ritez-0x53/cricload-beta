const BASE = "https://api.cricapi.com/v1";
const cache = new Map();
function getCached(key, ttlMs) {
    const entry = cache.get(key);
    if (!entry)
        return null;
    if (Date.now() - entry.at > ttlMs) {
        cache.delete(key);
        return null;
    }
    return entry.value;
}
function setCached(key, value) {
    cache.set(key, { at: Date.now(), value });
}
export async function cricApi(path, params = {}, ttlMs = 15_000) {
    const apikey = process.env.CRICAPI_KEY?.trim();
    if (!apikey)
        throw new Error("CRICAPI_KEY is not configured");
    const search = new URLSearchParams({ apikey });
    for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== "")
            search.set(k, String(v));
    }
    const url = `${BASE}${path}?${search.toString()}`;
    const cacheKey = `${path}?${search.toString().replace(`apikey=${apikey}`, "apikey=*")}`;
    const cached = getCached(cacheKey, ttlMs);
    if (cached !== null)
        return cached;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok)
        throw new Error(`CricAPI ${res.status} ${res.statusText}`);
    const json = (await res.json());
    if (json.status === "failure") {
        throw new Error(`CricAPI failure on ${path}: ${json.reason ?? "no reason provided"}`);
    }
    if (json.data === undefined)
        throw new Error(`CricAPI ${path} returned no data`);
    setCached(cacheKey, json.data);
    return json.data;
}
