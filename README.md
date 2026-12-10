# Tanapol Foundry Showcase

Premium engineering services storefront for Bug Rescue, AI Automation, High-Speed Web, and Custom Mobile/AI Systems.

## Stack
- Next.js App Router with React and TypeScript strict mode
- Tailwind CSS v4
- Zod environment contracts
- Vitest contract and palette tests
- GitHub Actions verification on pull requests and the feature branch

## Local development
Use Node.js 24 and npm 11 or newer.

```sh
npm install --no-audit --no-fund
npm run typecheck
npm run lint
npm run test:ci
npm run build
npm run dev
```

The repository intentionally does not commit a dependency lockfile in Batch 1. CI performs a clean npm install with strict peer resolution.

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

Unset values degrade safely. The Batch 1 storefront does not implement the live queue, intake estimator, CAPI delivery, or webhook processing.

## Scope policy
- Maximum two in-scope revision rounds.
- Out-of-scope work: 2,500 THB/hour after written approval.
- Emergency rush surcharge: +40% only when real capacity is confirmed. Rush is disabled by default.

## Verification
CI runs install, typecheck, lint, Vitest, and Next.js production build in that order.
