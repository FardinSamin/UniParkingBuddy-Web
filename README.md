# UniParkingBuddy Web

Public-facing frontend for the [UniParkingBuddy](https://github.com/FardinSamin/UniParkingBuddy) final-presentation prototype.

**Planned public address:** https://fardinsamin.github.io/UniParkingBuddy-Web/

## Source and visual design

All 46 frontend files were imported from the original `UniParkingBuddy/frontend/` at commit [`5c143653`](https://github.com/FardinSamin/UniParkingBuddy/commit/5c143653d30e78416bb40976351962950c421ce1). Jolisa's parking diagrams, styling, navigation, and Cathy's responsive layout are preserved. Deployment changes only handle Pages' URL base, React routing, and safe static demo fallback.

## Publish for free

The `.github/workflows/deploy-pages.yml` workflow automatically builds and deploys this website using GitHub Pages. Lint/tests/build run before deployment.

**One-time GitHub setting:** open [Settings → Pages](https://github.com/FardinSamin/UniParkingBuddy-Web/settings/pages), then select **GitHub Actions** under **Build and deployment → Source**. This setting cannot be configured by the GitHub file integration alone. After it is selected, select **Actions → Deploy UniParkingBuddy Web to GitHub Pages → Run workflow**, or push a change to main.

Build uses `/UniParkingBuddy-Web/` as the root and supplies a `404.html` fallback for bookmarked React routes. No payment card required for this public repository.

## Presentation fallback

While no hosted FastAPI backend is configured, GitHub Pages provides:
- The full original website and all three parking-lot schematics, with unknown live status rather than fabricated occupancy.
- A working, **explicitly synthetic** forecast demonstration that reproduces the original backend's `illustrative_schedule_v1` computation in the browser.
- Historical trends and camera occupancy correctly marked unavailable—GitHub Pages has no database or inference server.

For real API data, deploy the backend from the original repo and set the public build-time `VITE_API_BASE_URL=https://YOUR-BACKEND-ORIGIN`. This value is public; never include a password or token. The static demo fallback disengages when a hosted API origin is configured. See [DEPLOYMENT.md](DEPLOYMENT.md).

## Local development

```sh
npm ci
npm test
npm run lint
npm run build
npm run dev
```

The local Vite dev server still proxies `/api` to `http://127.0.0.1:5000`, or `API_PROXY_TARGET` when provided.
