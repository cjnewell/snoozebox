# Baby Tracker web

React and TypeScript frontend, built with Vite.

```bash
npm install
npm run dev
```

The app runs at http://localhost:5173.

## Tests

Tests live in `tests`, split by type. Unit and integration tests use Vitest, and acceptance tests use Playwright.

```bash
npm test                    # unit and integration
npm run test:unit
npm run test:integration
npm run test:acceptance
```

Playwright starts the dev server itself. Before writing acceptance tests that open a page, install its browser once:

```bash
npx playwright install chromium
```
