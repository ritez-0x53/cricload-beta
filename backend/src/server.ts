import "dotenv/config";
import express from "express";
import cors from "cors";
import { cricRouter } from "./routes/cric.js";

const app = express();
const PORT = Number(process.env.PORT || 4000);
const ORIGINS = (process.env.CORS_ORIGIN || "*")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: ORIGINS.includes("*") ? true : ORIGINS,
    credentials: false,
  }),
);
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

// Same path layout the frontend already calls.
app.use("/api/public/cric", cricRouter);

app.use((_req, res) => res.status(404).json({ error: "Not found" }));

app.listen(PORT, () => {
  console.log(`CricPulse backend listening on http://localhost:${PORT}`);
});
