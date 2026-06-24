# cricload — Full-stack export

Two folders:

- `frontend/` — React 18 + Vite + TypeScript + Tailwind v4 + react-router-dom
- `backend/` — Node + Express + TypeScript proxy for the CricAPI

The browser never sees your CricAPI key; the Express backend holds it and exposes
same-shape endpoints under `/api/public/cric/*` (matches the frontend's existing
fetch paths). Live updates use polling (CricAPI has no WebSocket).

---

## 1. Backend

```bash
cd backend
cp .env.example .env     # then paste your CRICAPI_KEY
npm install
npm run dev              # http://localhost:4000
```

### Endpoints

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/public/cric/matches?status=live\|upcoming\|completed` | Merges `/currentMatches` and `/matches`, deduped, mapped to UI shape |
| GET | `/api/public/cric/match/:id` | Full match (uses `/match_info`) |
| GET | `/api/public/cric/cricscore` | Lightweight live scores |
| GET | `/api/public/cric/series?search=&offset=` | List series |
| GET | `/api/public/cric/series/:id` | Series detail (uses `/series_info`) |
| GET | `/api/public/cric/players?search=&offset=` | List players |
| GET | `/api/public/cric/players/:id` | Player detail (uses `/players_info`) |
| GET | `/health` | Liveness probe |

### Env

```
PORT=4000
CRICAPI_KEY=...        # required
CORS_ORIGIN=http://localhost:5173,https://your-domain.com   # or *
```

### Production build

```bash
npm run build
npm start              # runs dist/server.js
```

---

## 2. Frontend

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

Dev server proxies `/api/*` to `http://localhost:4000`. Override with
`VITE_API_PROXY` in `.env`. For production, serve the built `dist/` behind the
same domain as the backend (or set up your reverse proxy so `/api/public/cric/*`
hits Express).

### Production build

```bash
npm run build          # outputs dist/
npm run preview        # local sanity check
```

---

## Notes

- Free CricAPI tier is 100 hits/day. The backend caches each path in-memory
  (15s–600s depending on volatility) to stay under the cap.
- Replace with Redis for multi-instance deployments.
