import assert from "node:assert/strict"
import test from "node:test"
import { flexPlan, landingAxis, origin, pitch, planEase, planFootprint, slidePlan } from "../app/variations/plan-motion.ts"

test("grip crossings follow the 20 px paper on all screen widths", () => {
  assert.equal(pitch, 20)
  assert.equal(origin, -1)
  for (const width of [320, 390, 768, 1440, 1920, 2560]) {
    const start = width / 2
    assert.equal(landingAxis(start, 118, 119, 0, width), start + 20)
    assert.equal(landingAxis(start, 119, 138, 0, width), start)
    assert.equal(landingAxis(start, 139, 118, 0, width), start - 40)
  }
})

test("the highlight follows the landing cells while the visible panel catches up", () => {
  const panel = { width: 215, height: 118, x: 609, y: 379 }
  const home = { panel, x: panel.x, y: panel.y }
  const preview = (x, y) => ({
    panel,
    x: landingAxis(home.x, 610, x, 113, 1327),
    y: landingAxis(home.y, 380, y, 130, 770),
  })
  assert.deepEqual(planFootprint(home), { left: 25, top: 16, cols: 11, rows: 6 })
  assert.deepEqual(planFootprint(preview(618, 390)), planFootprint(home))
  const target = preview(630, 360)
  const moved = { left: 26, top: 15, cols: 11, rows: 6 }
  slidePlan(panel, target.x, target.y, 0)
  for (const ms of [16, 100, 200]) {
    slidePlan(panel, target.x, target.y, ms)
    assert.deepEqual(planFootprint(target), moved)
  }
})

test("pressure follows velocity, fades outside the edge and leaves flat paper at rest", () => {
  const panel = { width: 200, height: 100, angle: 0, x: 200, y: 100, vx: 800, vy: 0, lift: 1 }
  const rest = new Float32Array([200, 100, 300, 100, 340, 100, 400, 100])
  const nodes = rest.slice()
  flexPlan(nodes, panel)
  const edge = nodes[2] - 300
  assert.ok(nodes[0] > 200 && edge > 2 && edge < 7)
  assert.ok(nodes[4] > 340 && nodes[4] - 340 < edge)
  assert.equal(nodes[6], 400)
  nodes.set(rest)
  flexPlan(nodes, { ...panel, vx: -800 })
  assert.ok(nodes[0] < 200)
  nodes.set(rest)
  flexPlan(nodes, { ...panel, vx: 0, lift: 0 })
  assert.deepEqual(nodes, rest)
})

test("pressure tracks the rotated plate and stays local on a fast flick", () => {
  const nodes = new Float32Array([200, 380, 380, 200])
  flexPlan(nodes, { width: 300, height: 60, angle: Math.PI / 2, x: 200, y: 200, vx: 0, vy: 2200, lift: 1 })
  assert.ok(nodes[1] > 380 && nodes[1] < 387)
  assert.deepEqual(nodes.slice(2), new Float32Array([380, 200]))
})

test("bounds stop a drop at the last whole cell that fits", () => {
  assert.equal(landingAxis(450, 440, -300, 300, 590), 310)
  assert.equal(landingAxis(450, 440, 1900, 300, 590), 590)
  assert.equal(landingAxis(450, 440, 1900, 435, 460), 450)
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
