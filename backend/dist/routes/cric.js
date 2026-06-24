import { Router } from "express";
import { cricApi } from "../cricapi/client.js";
import { mapCricApiMatch, mapCricApiMatches } from "../cricapi/mapper.js";
export const cricRouter = Router();
function setCache(res, seconds) {
    res.setHeader("Cache-Control", `public, max-age=${seconds}`);
}
cricRouter.get("/matches", async (req, res) => {
    const offset = req.query.offset ?? "0";
    const status = req.query.status ?? undefined;
    try {
        const [current, upcoming] = await Promise.all([
            cricApi("/currentMatches", { offset }, 20_000).catch(() => []),
            cricApi("/matches", { offset }, 60_000).catch(() => []),
        ]);
        const seen = new Set();
        const merged = [];
        for (const m of [...current, ...upcoming]) {
            if (m?.id && !seen.has(m.id)) {
                seen.add(m.id);
                merged.push(m);
            }
        }
        let matches = mapCricApiMatches(merged);
        matches = matches.map((m) => {
            if (m.status === "live" &&
                m.toss &&
                (m.toss.toLowerCase().includes("won by") ||
                    m.toss.toLowerCase().includes("drawn") ||
                    m.toss.toLowerCase().includes("tied") ||
                    m.toss.toLowerCase().includes("abandoned"))) {
                return {
                    ...m,
                    status: "completed",
                    result: m.toss,
                    toss: undefined,
                };
            }
            return m;
        });
        if (status)
            matches = matches.filter((m) => m.status === status);
        setCache(res, 15);
        res.json(matches);
    }
    catch (err) {
        console.error("[cric/matches]", err);
        res.status(502).json({ error: err.message });
    }
});
cricRouter.get("/match/:id", async (req, res) => {
    try {
        const data = await cricApi("/match_info", { id: req.params.id }, 10_000);
        const match = mapCricApiMatch(data);
        if (!match)
            return res.status(404).json({ error: "Match not found" });
        setCache(res, 10);
        res.json(match);
    }
    catch (err) {
        console.error("[cric/match]", err);
        res.status(502).json({ error: err.message });
    }
});
cricRouter.get("/cricscore", async (_req, res) => {
    try {
        const data = await cricApi("/cricScore", {}, 20_000);
        setCache(res, 20);
        res.json(data);
    }
    catch (err) {
        console.error("[cric/cricscore]", err);
        res.status(502).json({ error: err.message });
    }
});
cricRouter.get("/series", async (req, res) => {
    const offset = req.query.offset ?? "0";
    const search = req.query.search ?? "";
    try {
        const data = await cricApi("/series", { offset, search }, 300_000);
        setCache(res, 300);
        res.json(data);
    }
    catch (err) {
        console.error("[cric/series]", err);
        res.status(502).json({ error: err.message });
    }
});
cricRouter.get("/series/:id", async (req, res) => {
    try {
        const data = await cricApi("/series_info", { id: req.params.id }, 120_000);
        setCache(res, 120);
        res.json(data);
    }
    catch (err) {
        console.error("[cric/series_info]", err);
        res.status(502).json({ error: err.message });
    }
});
cricRouter.get("/players", async (req, res) => {
    const offset = req.query.offset ?? "0";
    const search = req.query.search ?? "";
    try {
        const data = await cricApi("/players", { offset, search }, 600_000);
        setCache(res, 600);
        res.json(data);
    }
    catch (err) {
        console.error("[cric/players]", err);
        res.status(502).json({ error: err.message });
    }
});
cricRouter.get("/players/:id", async (req, res) => {
    try {
        const data = await cricApi("/players_info", { id: req.params.id }, 600_000);
        setCache(res, 600);
        res.json(data);
    }
    catch (err) {
        console.error("[cric/players_info]", err);
        res.status(502).json({ error: err.message });
    }
});
