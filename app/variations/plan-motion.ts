import type { Panel } from "./field"

// Use the same page coordinates for the drawn cells and the grip. The
// reference has a 40px gutter and a 56.25px pitch at 1440px wide.
export function planGrid(width: number) {
  const compact = width < 650
  const inset = compact ? 20 : width / 36
  const columns = compact ? 12 : 24
  const pitch = Math.max(1, (width - 2 * inset - (compact ? 0 : 10)) / columns)
  return { inset, pitch, columns }
}

// Plan's artwork is tilted, but its occupancy stays on the page axes.
// Center a whole-cell footprint on the destination, independent of easing.
export function planFootprint(
  { inset, pitch }: ReturnType<typeof planGrid>,
  { x, y, panel }: { x: number; y: number; panel: Pick<Panel, "width" | "height"> },
) {
  const cols = Math.ceil(panel.width / pitch)
  const rows = Math.ceil(panel.height / pitch)
  const left = Math.round((x - inset) / pitch - cols / 2)
  const top = Math.round((y - inset) / pitch - rows / 2)
  return { left, top, cols, rows }
}

// The grip keeps its place inside a coarse cell. Count the pointer's cell
// crossings, even if a fast release happens before the sheet catches up.
export function landingAxis(
  origin: number, press: number, release: number, width: number, min: number, max: number,
) {
  const { inset, pitch } = planGrid(width)
  const cell = (v: number) => Math.floor((v - inset) / pitch)
  const steps = cell(release) - cell(press)
  const first = Math.ceil((min - origin) / pitch - 1e-6)
  const last = Math.floor((max - origin) / pitch + 1e-6)
  return origin + Math.max(first, Math.min(steps, last)) * pitch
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
