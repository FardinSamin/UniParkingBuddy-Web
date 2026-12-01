# UniParkingBuddy Web

Presentation website for the [UniParkingBuddy](https://github.com/FardinSamin/UniParkingBuddy) university smart-parking prototype.

**Website frontend:** This repository is a byte-for-byte import of the original `frontend/` at commit [`5c143653`](https://github.com/FardinSamin/UniParkingBuddy/commit/5c143653d30e78416bb40976351962950c421ce1), except the API client supports a configurable production URL. The appearance, lot schematics, responsive styles, navigation, and forecast UI are unchanged.

**Backend source of truth:** [FardinSamin/UniParkingBuddy](https://github.com/FardinSamin/UniParkingBuddy) retains FastAPI, YOLO/OpenCV, PostgreSQL schema, model assets, camera configurations, original frontend, tests, and research documentation.

## Deploy the public website

See [DEPLOYMENT.md](DEPLOYMENT.md) or use the included Render `render.yaml` static-site blueprint.

- Build: `npm ci && npm run build`; output directory: `dist`
- SPA rewrite: `/*` → `/index.html` (for pages like `/forecast`)
- Production FastAPI origin: set build-time `VITE_API_BASE_URL=https://YOUR-HOSTED-FASTAPI-ORIGIN` and redeploy.
- **Never** set `VITE_API_BASE_URL` to localhost, a database URL, or a secret. Vite client environment values are public.

**Important:** This is not a deployed backend. Without the separately reachable FastAPI service, the website cannot show current parking counts, forecasts, or historical trends. Do not present prerecorded video inference or synthetic forecasts as genuine live campus data. The hosted backend, hosted PostgreSQL, and authenticated local inference upload bridge require separate deployment and end-to-end verification.

## Local development

```sh
npm ci
npm test
npm run lint
npm run build
npm run dev
```

The development server proxies `/api` to the original local FastAPI server at `http://127.0.0.1:5000` by default. To use a different development backend, set `API_PROXY_TARGET` when starting Vite.
