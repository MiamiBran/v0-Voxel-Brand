# Brandon Bartlett's portfolio

An active portfolio for field operations, construction delivery, coordination,
handoffs, and systems thinking. Bootstrapped with v0 and built with Next.js,
React, and TypeScript.

**Verified live site:** https://www.bartlettbuilds.pro/

## Reality Engine review branch

`prototype/reality-engine-codex` starts at the Beaucoup drafting-sheet commit `863504e`.
The portfolio at `/` and its review alias at `/prototype` share the same
three-reality sheet. The work, method, lab and contact sections keep their
positions and selections as the reader cycles PLAN, FIELD and SYSTEM.
[The portfolio map](docs/live-portfolio-map.md) identifies the implementation
and evidence sources.

## Run this checkout

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm exec tsc --noEmit
pnpm exec next build --webpack
pnpm exec next start -H 127.0.0.1 -p 3002
```

Open [the local portfolio](http://127.0.0.1:3002/prototype). Vercel Git
deployments are disabled for this prototype branch in `vercel.json`.

## Evidence boundaries

Win the Handoff is an authored operating method, with schematic/reconstructed
evidence where identified. Truemate is a local working build. Do not claim
fabricated deployments, outcomes, users, clients, or metrics. Employer details,
private field records, email, resume, and availability remain outside the
unpublished candidates unless separately cleared.
