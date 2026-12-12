import assert from "node:assert/strict"
import test from "node:test"
import { flexPlan, landingAxis, origin, pitch, planEase, planFootprint, settlePlan, slidePlan } from "../app/variations/plan-motion.ts"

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

const plate = { width: 560, height: 440, angle: -.092, x: 900, y: 400, vx: 0, vy: 0, lift: 0 }
const paper = new Float32Array([900, 150, 1200, 400, 355, 770, 50, 50])

function shape(panel, reduced = false) {
  const target = paper.slice()
  flexPlan(paper, target, panel, true, reduced)
  return target
}

test("at 15% warp the sheet bends about half a cell at the edge and one at the fold", () => {
  const contour = shape(plate)
  const arch = paper[1] - contour[1]
  const edge = contour[2] - paper[2]
  const fold = paper[5] - contour[5]
  assert.ok(arch > .75 * pitch && arch < 1.125 * pitch)
  assert.ok(edge > .5 * pitch && edge < .75 * pitch)
  assert.ok(fold > .75 * pitch && fold < 1.125 * pitch)
  assert.ok(Math.abs(contour[6] - paper[6]) < .1)
  assert.ok(Math.abs(contour[7] - paper[7]) < .1)
})

test("travel pushes the leading edge while reduced motion keeps the resting contour", () => {
  const right = { ...plate, vx: 800, lift: 1 }
  const left = { ...right, vx: -800 }
  assert.ok(shape(right)[2] > shape(plate)[2])
  assert.ok(shape(right)[2] > shape(left)[2])
  assert.deepEqual(shape(right, true), shape(plate))
})

test("the mesh settles precisely after a flick, including a delayed frame", () => {
  const nodes = shape({ ...plate, vx: 1800, vy: -600, lift: 1 })
  const target = shape(plate)
  const speed = new Float32Array(nodes.length)
  assert.equal(settlePlan(nodes, speed, target, .5), true)
  assert.notDeepEqual(nodes, target)
  for (let i = 0; i < 90; i++) settlePlan(nodes, speed, target, 1 / 60)
  assert.deepEqual(nodes, target)
  assert.equal(settlePlan(nodes, speed, target, 1 / 60), false)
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
