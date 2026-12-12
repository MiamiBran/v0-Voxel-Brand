import type { Panel } from "./field"

// Match .grid-paper in globals.css. Both the grip and the ink use CSS pixels,
// regardless of device pixel ratio or the number of cells visible.
export const pitch = 20
export const origin = -1
export const warpStrength = 0

function gaussian(n: number) {
  return Math.exp(-n * n)
}

// The panels hold a contour even at rest. Lift deepens it and the visible
// panel's velocity compresses the lines on the leading edge.
export function flexPlan(rest: Float32Array, target: Float32Array, p: Panel, primary: boolean, reduced: boolean) {
  if (!warpStrength) return
  const c = Math.cos(p.angle), s = Math.sin(p.angle)
  const rx = p.width / 2, ry = p.height / 2
  if (!rx || !ry) return
  const radius = Math.min(144, rx * .78)
  const bevel = Math.min(radius, ry * .46 + pitch)
  const vx = reduced ? 0 : Math.tanh(p.vx / 1300)
  const vy = reduced ? 0 : Math.tanh(p.vy / 1300)
  const force = warpStrength * ((primary ? 1 : .37) + (reduced ? 0 : p.lift * .18))

  for (let i = 0; i < rest.length; i += 2) {
    const dx = rest[i] - p.x, dy = rest[i + 1] - p.y
    const u = dx * c + dy * s, v = dy * c - dx * s
    const edgeX = Math.max(0, Math.abs(u) - rx + pitch * 2.3)
    const edgeY = Math.max(0, Math.abs(v) - ry + pitch * 2.3)
    const edge = Math.exp(-(edgeX * edgeX + edgeY * edgeY) / (bevel * bevel))
    const nx = u / rx, ny = v / ry
    const swell = gaussian(nx) * gaussian(v / (ry + pitch * 2))
    const pressure = force * (.57 * edge + .43 * swell)
    target[i] += pressure * (bevel * (nx + ny * .38) + radius * .36 * vx)
    target[i + 1] += pressure * (bevel * (ny - nx * .38) + radius * (.36 * vy - .21))
    target[i + 1] -= swell * force * bevel * .64 * gaussian((ny + 1) * 1.5)

    // Carry the lower-left fold into the open space below the signature.
    if (primary && dx < 0) {
      const trail = (dy - ry * .88 + dx * .32) / radius
      const wave = gaussian((dx + rx * 1.78) / (rx * 1.54)) * Math.min(1, -dx / rx)
      const pull = radius * wave * gaussian(trail) * force
      target[i] += pull * .6
      target[i + 1] -= pull * .94
    }
  }
}

// Use bounded time steps and snap the last fraction of a pixel so the
// board can stop requesting frames once the paper has settled.
export function settlePlan(nodes: Float32Array, speed: Float32Array, target: Float32Array, dt: number) {
  let moving = false
  const elapsed = Math.min(.033, dt)
  for (let i = 0; i < nodes.length; i++) {
    const delta = target[i] - nodes[i]
    const v = speed[i] + (364 * delta - 24 * speed[i]) * elapsed
    if (Math.abs(delta) > .025 || Math.abs(v) > .3) {
      nodes[i] += v * elapsed
      speed[i] = v
      moving = true
    } else {
      nodes[i] = target[i]
      speed[i] = 0
    }
  }
  return moving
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
