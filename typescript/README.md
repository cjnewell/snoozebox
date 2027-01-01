# Baby Tracker web

React and TypeScript frontend, built with Vite.

```bash
npm install
npm run dev
```

The app runs at http://localhost:5173. It needs the [API](../python/README.md) running at http://localhost:8000: the dev server passes requests for `/api` on to it. Set `API_URL` to use an API somewhere else.

## Design guide

[`src/theme.ts`](src/theme.ts) is the one place for fonts, text sizes, colors (light and dark), spacing and corners. Edit a value there and it changes across the app. Components use those values by role, such as `primary` or `h1`, and never contain their own.

## Tests

Tests live in `tests`, split by type. Unit and integration tests use Vitest, and acceptance tests use Playwright.

```bash
npm test                    # unit and integration
npm run test:unit
npm run test:integration
npm run test:acceptance
```

The acceptance tests use the real API. Playwright starts it and the dev server itself, on ports 8001 and 5174, with a separate database that is rebuilt on every run, so your own data is never touched. They need [uv](https://docs.astral.sh/uv/) and the [database](../README.md) running, and Playwright's browser installed once:

```bash
npx playwright install chromium
```
