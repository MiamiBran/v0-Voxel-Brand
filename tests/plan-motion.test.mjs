import assert from "node:assert/strict"
import test from "node:test"
import { landingAxis, planEase, planFootprint, planGrid, slidePlan } from "../app/variations/plan-motion.ts"

test("the same fixed cells light up from hover through release", () => {
  const grid = planGrid(1440)
  assert.deepEqual(grid, { inset: 40, pitch: 56.25, columns: 24 })
  // Measured 4 × 3 footprint on Beaucoup's work link, then a drag toward
  // the right edge. Highlighting follows the target while the panel lags.
  const panel = { width: 224.98, height: 168.73, x: 1221.23, y: 405.62 }
  const home = { panel, x: panel.x, y: panel.y }
  const initial = { left: 19, top: 5, cols: 4, rows: 3 }
  assert.deepEqual(planFootprint(grid, home), initial)
  const preview = (x, y) => ({
    panel,
    x: landingAxis(home.x, 1212, x, 1440, 152.5, 1277.5),
    y: landingAxis(home.y, 397, y, 1440, 124.38, 815),
  })
  assert.deepEqual(planFootprint(grid, preview(1215, 393)), initial)
  const target = preview(1310, 267)
  const moved = { left: 20, top: 3, cols: 4, rows: 3 }
  assert.deepEqual(planFootprint(grid, target), moved)
  slidePlan(panel, target.x, target.y, 0)
  for (const ms of [16, 100, 200]) {
    slidePlan(panel, target.x, target.y, ms)
    assert.deepEqual(planFootprint(grid, target), moved)
  }
})

test("narrow sheets fit twelve columns between the phone gutters", () => {
  const { columns, pitch, inset } = planGrid(390)
  assert.equal(columns, 12)
  assert.equal(pitch * columns + inset * 2, 390)
})

test("the grip selects the cell, including for equal-length drags", () => {
  // Pointer coordinates and settled deltas observed at 1440 × 900 on Beaucoup.
  const paths = [
    [1176, 328, 1152, 352, -56.25, 0],
    [1156, 370, 1132, 394, 0, 56.25],
    [1208, 368, 842, 280, -337.5, -56.25],
    [440, 747, 656, 486, 168.75, -281.25],
    [926, 368, 611, 655, -281.25, 281.25],
  ]
  const delta = (start, end) => landingAxis(450, start, end, 1440, 0, 900) - 450
  for (const [x, y, toX, toY, dx, dy] of paths) {
    assert.deepEqual([delta(x, toX), delta(y, toY)], [dx, dy])
  }
})

test("bounds stop a drop at the last whole cell that fits", () => {
  assert.equal(landingAxis(450, 440, -300, 1440, 300, 590), 337.5)
  assert.equal(landingAxis(450, 440, 1900, 1440, 300, 590), 562.5)
  assert.equal(landingAxis(450, 440, 1900, 1440, 430, 460), 450)
})

test("the measured step response settles without overshoot", () => {
  const observed = [0, .338, .602, .776, .877, .934, .966]
  observed.forEach((value, frame) => {
    assert.ok(Math.abs(planEase(frame * 1000 / 60) - value) < .002)
  })
  assert.equal(planEase(200), 1)
  assert.equal(planEase(350), 1)
})

test("a reversal starts at the displayed position, even between frames", () => {
  const panel = { x: 0, y: 100 }
  slidePlan(panel, 100, 0, 0)
  slidePlan(panel, -20, 120, 50)
  assert.ok(Math.abs(panel.x - 77.6) < .2)
  assert.ok(Math.abs(panel.y - 22.4) < .2)
  slidePlan(panel, -20, 120, 250)
  assert.deepEqual([panel.x, panel.y, panel.slide], [-20, 120, undefined])
})
