# Tanapol Foundry Showcase

Premium engineering services storefront for Bug Rescue, AI Automation, High-Speed Web, and Custom Mobile/AI Systems.

## Stack
- Next.js App Router with React and TypeScript strict mode
- Tailwind CSS v4
- Zod environment contracts
- Vitest contract and palette tests
- Playwright Chromium production E2E at a 375 × 812 viewport
- GitHub Actions production verification on pull requests and the Batch 4 feature branch

## Local development

Use Node.js 24 and npm 11 or newer.

```sh
npm install --no-audit --no-fund
npm run typecheck
npm run lint
npm run test:ci
npm run build
npx playwright install chromium
npm run test:e2e
npm run dev
```

The repository intentionally does not commit a dependency lockfile. CI performs a clean npm install with strict peer resolution. The E2E suite starts the production server with `npm run start -- --port 3000` after the production build.

## Environment

All credentials belong in deployment environment variables. Never commit secrets or customer data.

Server-only optional values:
- `META_PIXEL_ID`
- `META_CAPI_ACCESS_TOKEN`
- `N8N_WEBHOOK_URL`

Public optional URLs:
- `NEXT_PUBLIC_MESSENGER_URL`
- `NEXT_PUBLIC_LINE_URL`
- `NEXT_PUBLIC_SITE_URL`

Unset values degrade safely. External integrations are optional and must not expose customer data or credentials in browser output or application logs.

## SEO and security

- Canonical metadata, `robots.txt`, and `sitemap.xml` use the configured public site URL with a production fallback.
- JSON-LD is emitted once from the root layout and derives four services and eight package offers from the shared service catalog. Prices use THB; no review ratings are fabricated.
- Production responses include a restrictive Content Security Policy and browser security headers. The policy permits the dedicated local scanner worker and same-origin application connections.

## Scope policy
- Maximum two in-scope revision rounds.
- Out-of-scope work: 2,500 THB/hour after written approval.
- Emergency rush surcharge: +40% only when real capacity is confirmed. Rush is disabled by default.

## Verification

CI runs dependency installation, Chromium installation, typecheck, lint, Vitest, Next.js production build, and Playwright E2E in that order. The E2E suite covers mobile overflow, metadata and JSON-LD, security headers, reading modes, queue capacity, local proof tools, estimator calculations, clipboard handling, and synthetic lead intake.
