# UniParkingBuddy final-presentation deployment

## Deployment boundaries

The visual React site here is copied from `FardinSamin/UniParkingBuddy/frontend` at `5c143653d30e78416bb40976351962950c421ce1`. The only source-code difference at import is in `src/apiClient.ts`: it supports a separately deployed FastAPI server by setting `VITE_API_BASE_URL`. No layout, diagram, CSS, or React route was redesigned.

### Publish this site on Render

- Choose **New > Static Site** in Render, connect this repository, select `main`.
- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Configure a rewrite `/*` to `/index.html` for deep-link support (also specified by `render.yaml` for blueprint deployments).
- Set **VITE_API_BASE_URL** to the public **HTTPS origin** of a separately deployed FastAPI service, for example `https://YOUR-API-SERVICE.onrender.com`, after that service is available. **Do not** use `localhost`, a private PostgreSQL URI, or secrets in any `VITE_*` variable. Vite embeds this configuration in public JavaScript at build time.
- After creating or changing `VITE_API_BASE_URL`, rebuild/redeploy the frontend.

The website has no server or database of its own. Without a reachable API, pages must report availability as unavailable; do not fabricate live parking counts. In the current code, the forecast page also depends on the FastAPI `GET /api/forecast` endpoint.

### Backend functionality checklist (not yet automatically deployed by this repository)

The original Python `backend/main.py` couples OpenCV video windows, YOLO inference, an in-memory FastAPI API, and optional local PostgreSQL persistence. It cannot be deployed unchanged as an always-on headless web API. To support the final demonstration:

1. Deploy a **headless FastAPI web service** from the existing backend repository. Preserve validated parking-space configurations. The public service must serve `GET /api/lots`, `/api/forecast`, `/api/status/{camera}`, `/api/history/...`, and `/api/trends/...` as applicable, with meaningful unavailable states.
2. Connect **hosted PostgreSQL** through a server-only `DATABASE_URL`. Initialize the approved four-table schema in a *new empty database* and explicitly register the existing lot/space configurations. Never commit a database password. The database running on a laptop is not a public database service.
3. Run YOLO/OpenCV **locally on an authorized processing workstation**, with a separately implemented authenticated HTTPS push of timestamped per-space observations to the web service. Do not open the local database or CV API directly to the public internet. Use TLS, an access token stored only in the workstation and backend service, freshness checks, schema validation, and replay protection.
4. Store only anonymous per-space observations (no video or identifying information) and label prerecorded inference events explicitly as **demo footage**, not real-time campus occupancy. The future-availability demo is synthetic, **not** trained or validated on real campus traffic.
5. Validate an end-to-end run: workstation inference → secured ingest → hosted DB/availability API → public React pages. Add a fallback presentation plan for interrupted inference/network.

The headless service, hosted database, and secure upload bridge **are not created by merely publishing this React repo**. Do not state that all backend functionality is online until tested.

## Local frontend

```sh
npm ci
npm test
npm run lint
npm run build
npm run dev
```

For local development, Vite continues to proxy `/api` to `http://127.0.0.1:5000`. This keeps local behavior unchanged. A production deployment can set `VITE_API_BASE_URL` to its HTTPS backend origin.
