import assert from "node:assert/strict"
import test from "node:test"
import { camera, ramp } from "../app/journey/floor-motion.ts"

const start = { a: .8, b: -.06, c: .06, d: .8, e: 812, f: 548 }
const arrival = { x: 999, y: 600, scale: 1.2 }
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`)

test("taking the floor off the dragged, tilted drawing preserves all four corners", () => {
  for (const m of [start, { ...start, e: 17, f: 230 }, { ...start, a: .4, d: .4 }]) {
    const pose = camera(0, 1440, 900, m, arrival)
    const u = Math.cos(pose.tilt) * pose.scale
    const v = Math.sin(pose.tilt) * pose.scale
    for (const i of [0, 16]) {
      for (const j of [0, 9]) {
        const x = (i + j) * 17
        const y = j * 5.25 - i * 4
        const dx = (i - 8 + j - 4.5) * 21
        const dy = ((j - 4.5) * 21 - (i - 8) * 16) * 21 / 68
        close(pose.x + u * dx - v * dy, m.e + m.a * x + m.c * y)
        close(pose.y + v * dx + u * dy, m.f + m.b * x + m.d * y)
      }
    }
  }
})

test("the marked tiles fill the view with margin on phones, desktop and landscape", () => {
  for (const [width, height] of [[320, 568], [390, 844], [1440, 900], [844, 390]]) {
    const pose = camera(.42, width, height, start, arrival)
    close(pose.x, width / 2)
    close(pose.y, height * .55)
    close(pose.tilt, 0)
    close(pose.scale * 525, Math.min(width * .94, height * .54 * 525 / 155))
  }
})

test("the same scroll position always restores the kitchen, even after resizing or reversing", () => {
  const resized = { x: 194, y: 481, scale: .59 }
  for (const end of [arrival, resized]) {
    for (const p of [1, .96, .85, 1.02]) {
      const pose = camera(p, 390, 844, start, end)
      close(pose.x, end.x)
      close(pose.y, end.y)
      close(pose.scale, end.scale)
      close(pose.tilt, 0)
    }
  }
  assert.equal(ramp(.48, .78, 0), 0)
  assert.equal(ramp(.48, .78, 1), 1)
})
