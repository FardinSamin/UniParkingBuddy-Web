# UniParkingBuddy Web — presentation deployment

## GitHub Pages (free)

Frontend: [FardinSamin/UniParkingBuddy-Web](https://github.com/FardinSamin/UniParkingBuddy-Web)

Planned URL after Pages activation: **https://fardinsamin.github.io/UniParkingBuddy-Web/**

`.github/workflows/deploy-pages.yml` installs, lints, tests, builds and deploys `dist`. The generated `404.html` allows React Router deep links and browser refresh. The `Vite` base is `/UniParkingBuddy-Web/` on Pages and `/` locally. All public lot cards, lot schematics, navigation and design are retained.

**Mandatory one-time repository-admin step:**
1. Open https://github.com/FardinSamin/UniParkingBuddy-Web/settings/pages
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Then go to **Actions → Deploy UniParkingBuddy Web to GitHub Pages → Run workflow** (or push another change).
4. Verify **Actions → Deploy…** shows green, the public URL loads, and links to `/forecast`, `/about`, `/parking-lot1`, `/parking-lot2`, `/parking-lot3` and `/history/lot1` load upon refresh.

The first automated deploy attempt failed at `actions/configure-pages@v5` with **Get Pages site failed / Not Found**, confirming Pages is not yet enabled. No API credential or credit card should be required to enable Pages for this public repo.

## API and database limitations

GitHub Pages **cannot execute FastAPI, PostgreSQL, YOLO, OpenCV or video inference**. The static site fallback provides only:
- Known lot IDs and accurate configured-space capacities from `configs/camera_1.json`, `camera_2.json`, `camera_3.json` in the backend repo (139, 57, 69); these are marked **status unavailable** when there is no processor.
- Original lot diagrams with unknown status rather than fake occupied/available counts.
- Browser-based deterministic, explicitly synthetic scheduling forecasts, matching the backend `illustrative_schedule_v1` model (no database, no learned model).
- No fabricated historical snapshots or live occupancy.

The original [backend repo](https://github.com/FardinSamin/UniParkingBuddy) remains the source of truth for FastAPI, YOLO/OpenCV, schema and original frontend. To enable end-to-end occupancy/history:

1. Deploy a reachable HTTPS **headless FastAPI** service separately (local `backend/main.py` is GUI-coupled and cannot be deployed unchanged).
2. Provision separate private PostgreSQL, load the approved schema and registered configurations in a new empty DB, and keep connection credentials server-only.
3. Supply validated observations from an authorized inference worker via an authenticated ingestion mechanism. Recorded video replay is demo source data, not current campus occupancy.
4. Configure a frontend build-time **`VITE_API_BASE_URL`** containing the API's HTTPS *origin only*, e.g. `https://api.example.org` (do not add `/api`). Trigger a fresh build. Remote API CORS must allow the public website origin.
5. Validate actual read API, storage, freshness, and the full pipeline before presenting them as functioning.

The website remains online independently of the backend. Real current occupancy and PostgreSQL trends are **not live** until these steps are implemented and tested.

## Local development

```sh
npm ci
npm test
npm run lint
npm run build
npm run dev
```
