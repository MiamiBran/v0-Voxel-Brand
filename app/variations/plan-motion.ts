import type { Panel } from "./field"

// Match .grid-paper in globals.css. Both the grip and the ink use CSS pixels,
// regardless of device pixel ratio or the number of cells visible.
export const pitch = 20
export const origin = -1

// Move shared intersections in the panel's rotated coordinate system.
// Velocity is already smoothed by the board and decays through the drop.
export function flexPlan(nodes: Float32Array, p: Panel) {
  const cos = Math.cos(p.angle), sin = Math.sin(p.angle)
  const rx = p.width / 2, ry = p.height / 2
  const speed = Math.hypot(p.vx, p.vy)
  const pull = 4.8 / (speed + 480)
  const swell = 1.2 * p.lift + 1.6 * speed / (speed + 480)
  const range = pitch * 5
  for (let i = 0; i < nodes.length; i += 2) {
    const dx = nodes[i] - p.x, dy = nodes[i + 1] - p.y
    const u = dx * cos + dy * sin, v = dy * cos - dx * sin
    // Smoothly taper pressure over the next five cells outside each edge.
    const a = Math.max(0, Math.abs(u) - rx), b = Math.max(0, Math.abs(v) - ry)
    const d = (a * a + b * b) / (range * range)
    if (d >= 1) continue
    const weight = (1 - d) ** 3
    const nx = Math.max(-1, Math.min(1, u / rx))
    const ny = Math.max(-1, Math.min(1, v / ry))
    nodes[i] += weight * (pull * p.vx + swell * (nx * cos - ny * sin))
    nodes[i + 1] += weight * (pull * p.vy + swell * (ny * cos + nx * sin))
  }
}

// Plan's artwork is tilted, but its occupancy stays on the page axes.
// Center a whole-cell footprint on the destination, independent of easing.
export function planFootprint({ x, y, panel }: { x: number; y: number; panel: Pick<Panel, "width" | "height"> }) {
  const cols = Math.ceil(panel.width / pitch)
  const rows = Math.ceil(panel.height / pitch)
  const left = Math.round((x - origin) / pitch - cols / 2)
  const top = Math.round((y - origin) / pitch - rows / 2)
  return { left, top, cols, rows }
}

// The grip keeps its place inside the cell. Count the pointer's cell
// crossings, even if a fast release happens before the sheet catches up.
export function landingAxis(
  start: number, press: number, release: number, min: number, max: number,
) {
  const cell = (v: number) => Math.floor((v - origin) / pitch)
  const steps = cell(release) - cell(press)
  const first = Math.ceil((min - start) / pitch - 1e-6)
  const last = Math.floor((max - start) / pitch + 1e-6)
  return start + Math.max(first, Math.min(steps, last)) * pitch
}

// Evaluate the measured cubic-bezier(.23, 1, .32, 1) on the frame clock.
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

// Retarget from the visible position even when the highlighted cells
// have already moved ahead during a fast reversal.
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
