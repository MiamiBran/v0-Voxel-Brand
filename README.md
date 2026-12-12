# Brandon Bartlett's portfolio

An active portfolio for field operations, construction delivery, coordination,
handoffs, and systems thinking. Bootstrapped with v0 and built with Next.js,
React, and TypeScript.

**Verified live site:** https://www.bartlettbuilds.pro/

## Which version is live?

As checked on 2026-10-03, GitHub `main` and Vercel production both point to
`62b32b478db7cfa8883a69214206dee3449ac794`. The public site still has the
Operations, Systems, Experiments, and Contact structure.

Two local review candidates are newer than the live site:

- The primary `Gauntlet` checkout contains the six-section Handoff Atlas
  candidate with a global PLAN/FIELD presentation.
- The separate review worktree contains the five-section blueprint candidate,
  project-local Plan/Field details, four interactive tower layers, and nested
  inspections. Its review record is `docs/approved-blueprint-review.md`.

Both candidates are uncommitted. Their files differ and must not be treated as
interchangeable or silently merged. Neither candidate is a public deployment.
The separate review candidate remains approval-bound before commit, merge,
push, or deployment.

## Brand variations preview

On `prototype/brand-variations`, compare three approved visual studies
based on the drafting sheet at `863504e`. The final direction is open.
Each study consists of one full-screen hero, two draggable project panels,
and a contact footer.

```sh
pnpm install --frozen-lockfile
pnpm tsc --noEmit
ulimit -n 65536
BRAND_VARIATIONS_PREVIEW=1 pnpm next dev --webpack -p 3010
```

Open [the sandbox](http://localhost:3010/variations). The preview flag keeps
the webpack cache in memory, scopes file tracing to this checkout and hides
the development badge. Select Plan, Field or Systems to compare the same gesture.

- [Plan · Drafting sheet](http://localhost:3010/variations#a) bends the grid around each panel on the warm gray paper from `main`. Rose lines mark compression.
- [Field · Voxel topography](http://localhost:3010/variations#b) raises and lights individual columns.
- [Systems · CAD instrument](http://localhost:3010/variations#c) draws the grid toward the active corners and tracks coordinates.

Drag either panel or focus it and use the arrow keys. Shift increases the
step. Home restores that panel and Reset restores both. Reduced motion
keeps direct movement and skips cursor ripples and spring settling.

## Run locally

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Verification:

```sh
pnpm lint
pnpm exec tsc --noEmit --pretty false
pnpm exec next build --webpack
```

The separate blueprint review worktree also contains
`scripts/verify-blueprint.cjs` for its production-preview interaction checks.
That script is not part of the current GitHub `main` version.

## Evidence boundaries

Win the Handoff is an authored operating method, with schematic/reconstructed
evidence where identified. Truemate is a local working build. Do not claim
fabricated deployments, outcomes, users, clients, or metrics. Employer details,
private field records, email, resume, and availability remain outside the
unpublished candidates unless separately cleared.

This README update is a local review change. Publishing it to `main` can trigger
the existing Vercel integration; no hosting changes were made during alignment.
