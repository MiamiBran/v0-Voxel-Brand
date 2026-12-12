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

## Review the complete portfolio

On `prototype/brand-variations`, start the preview below and open
[the full page](http://localhost:3010/journey). The home page and the
three isolated cover studies at `/variations` are separate.

**Change reality** cycles Plan → Field → Systems in place. All three
show the same projects, assignments and results. Plan shows sequencing,
Field shows the conditions crews worked in, and Systems shows rules and
handoffs. **Index** navigates the page. The existing `#plan`, `#field` and
`#systems` bookmarks still locate the cover, kitchen and Truemate.

1. **Cover** — Move either grip by dragging or using the arrow keys.
   Cycle all three views. Each remembers its own panel positions. Reset
   restores both panels across all views.
2. **Win the Handoff** — Follow Selected work or scroll. Open the
   reconstructed kitchen and complete the hood check. Change reality
   with the project open, then close it. The decision carries through to
   the kitchen and cover. Escape and browser Back also return to the opener.
3. **Experience** — Switch midway down the role list. The detail for each
   assignment changes in place. The restaurant closeout and occupied
   grocery remodels are separate records. The kitchen reconstruction
   illustrates the method and makes no claim about either outcome.
4. **Truemate** — Approve as Sam, change reality, then open the ledger.
   Both displays share one decision. The illustrated balances should read
   200, 50 and 50. This mirrors
   `SharedExpenseTest.testLargeExpenseWaitsForMajorityApprovalThenSettles`.
   Weekly close is separate. No transaction is sent.
5. **Contact** — Check the skyline in all three views, the LinkedIn
   destination and Back to top. The selected reality stays active.

Repeat on a narrow screen and with reduced motion. Switching keeps the
scroll position, project and decision state. Reload starts a fresh visit.
For the grid and floor projection tests, run
`node --experimental-strip-types --test tests/*.test.mjs` on Node 22.14 or later.

## Brand variations preview

On `prototype/brand-variations`, compare three approved visual studies
based on the drafting sheet at `863504e`. Keep these available for comparison.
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

- [Plan · Drafting sheet](http://localhost:3010/variations#a) uses a fixed grid on warm drafting paper with moving highlights.
- [Field · Voxel topography](http://localhost:3010/variations#b) raises and lights individual columns.
- [Systems · CAD instrument](http://localhost:3010/variations#c) draws the grid toward the active corners and tracks coordinates.

Drag either panel or focus it and use the arrow keys. Shift increases the
step. Home restores that panel and Reset restores both. Reduced motion
applies positions immediately and skips the cursor ripples and spring settling.

### Plan panel movement

The mouse interaction follows measurements from the [Beaucoup homepage](https://beaucoup.studio/en/).
Hover shifts a panel 5 px right and 5 px up. Press brings it forward and
undoes that offset. The panel follows freely at its original size and angle.
Each new destination starts a 200 ms `cubic-bezier(.23, 1, .32, 1)` transition
from the current visible position. The panel covers about 78% of a single
step in 50 ms and 97% in 100 ms.

Plan uses the original Bartlett paper spacing of 20 CSS px at every viewport
width. The lines and registration marks stay fixed. The cursor and main
panel change the color of nearby lines without displacing them.

Hover lights the panel's footprint in rose. As the pointer crosses a cell
boundary, the highlight previews the destination ahead of the panel.
Releasing the mouse moves the panel by the number of cells crossed.

Touch and pen retain direct dragging. Field and Systems keep free placement.
Run `node --experimental-strip-types --test tests/plan-motion.test.mjs` with
Node 22.14 or later to check the grid, release positions and easing curve.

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
