import type { Panel } from "./field"

// The grip keeps its place inside a coarse cell. Count the pointer's cell
// crossings, even if a fast release happens before the sheet catches up.
export function landingAxis(
  origin: number, press: number, release: number, width: number, min: number, max: number,
) {
  const inset = width / 36
  const pitch = (width - 2 * inset - 10) / 24
  const cell = (v: number) => Math.floor((v - inset) / pitch)
  const steps = cell(release) - cell(press)
  const first = Math.ceil((min - origin) / pitch - 1e-6)
  const last = Math.floor((max - origin) / pitch + 1e-6)
  return origin + Math.max(first, Math.min(steps, last)) * pitch
}

// Evaluate cubic-bezier(.23, 1, .32, 1) on the same clock as the mesh.
// Inverting the x curve keeps the 200 ms transition independent of frame rate.
export function planEase(elapsed: number) {
  if (elapsed >= 200) return 1
  const t = Math.max(0, elapsed / 200)
  let u = t
  for (let i = 0; i < 4; i++) {
    const x = ((.73 * u - .42) * u + .69) * u
    u -= (x - t) / ((2.19 * u - .84) * u + .69)
  }
  return 1 - (1 - u) ** 3
}

export interface Slide {
  start: number
  fromX: number
  fromY: number
  toX: number
  toY: number
}

// Sample the in-flight transition before retargeting it. Both the DOM and
// the pressure field use p.x/y, including the lag during a fast reversal.
export function slidePlan(p: Panel & { slide?: Slide }, x: number, y: number, ms: number) {
  const slide = p.slide
  if (slide) {
    const progress = planEase(ms - slide.start)
    p.x = slide.fromX + (slide.toX - slide.fromX) * progress
    p.y = slide.fromY + (slide.toY - slide.fromY) * progress
    if (slide.toX === x && slide.toY === y) {
      if (progress === 1) p.slide = undefined
      return
    }
  }
  p.slide = p.x === x && p.y === y
    ? undefined
    : { start: ms, fromX: p.x, fromY: p.y, toX: x, toY: y }
}
