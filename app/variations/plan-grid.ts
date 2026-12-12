import type { Field, Frame } from "./field"
import { flexPlan, origin, pitch, planFootprint } from "./plan-motion"

// Each rounded cell follows the same four intersections as its neighbors.
// Build the fill from those exact outlines so the tint travels with the ink.
function cell(path: Path2D, nodes: Float32Array, i: number, stride: number, fill = false) {
  const ax = nodes[i], ay = nodes[i + 1]
  const bx = nodes[i + 2], by = nodes[i + 3]
  const cx = nodes[i + stride + 2], cy = nodes[i + stride + 3]
  const dx = nodes[i + stride], dy = nodes[i + stride + 1]
  const r = 3.8
  path.moveTo(ax + r, ay)
  path.lineTo(bx - r, by)
  path.quadraticCurveTo(bx, by, bx, by + r)
  path.lineTo(cx, cy - r)
  path.quadraticCurveTo(cx, cy, cx - r, cy)
  // The cells below and to the left already stroke these shared edges.
  if (fill) path.lineTo(dx + r, dy)
  else path.moveTo(dx + r, dy)
  path.quadraticCurveTo(dx, dy, dx, dy - r)
  if (fill) path.lineTo(ax, ay + r)
  else path.moveTo(ax, ay + r)
  path.quadraticCurveTo(ax, ay, ax + r, ay)
  if (fill) path.closePath()
}

export function createPlanGrid(canvas: HTMLCanvasElement): Field {
  const ctx = canvas.getContext("2d", { alpha: false })!
  const style = getComputedStyle(canvas)
  const paper = style.getPropertyValue("--paper").trim()
  const ink = style.getPropertyValue("--ink").trim()
  const rose = style.getPropertyValue("--rose").trim()
  let rest = new Float32Array(0)
  let nodes = new Float32Array(0)
  let previous: ReturnType<typeof planFootprint> | undefined
  let viewport = ""
  let bent = false

  function draw({ width, height, dpr, landing, panels, reduced }: Frame) {
    const size = `${width}/${height}/${dpr}`
    const resized = viewport !== size
    const cols = Math.ceil(width / pitch) + 2
    const rows = Math.ceil(height / pitch) + 2
    const stride = (cols + 1) * 2
    if (resized) {
      viewport = size
      rest = new Float32Array(stride * (rows + 1))
      nodes = new Float32Array(rest.length)
      // Leave one extra cell at every edge so a pull can't expose a seam.
      for (let y = 0, i = 0; y <= rows; y++) {
        for (let x = 0; x <= cols; x++) {
          rest[i++] = origin + .5 + (x - 1) * pitch
          rest[i++] = origin + .5 + (y - 1) * pitch
        }
      }
    }

    const next = landing && planFootprint(landing)
    const moving = reduced ? [] : panels.filter(p => p.lift > .002 || Math.abs(p.vx) + Math.abs(p.vy) > 1)
    if (!resized && !bent && !moving.length && next?.left === previous?.left && next?.top === previous?.top &&
        next?.cols === previous?.cols && next?.rows === previous?.rows) return false
    previous = next
    bent = moving.length > 0
    nodes.set(rest)
    for (const panel of moving) flexPlan(nodes, panel)

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, width, height)
    ctx.strokeStyle = ink + "1e"
    ctx.lineWidth = 1
    ctx.fillStyle = rose + "1a"
    // Batch by row to keep path rasterization bounded on dense screens.
    for (let y = 0; y < rows; y++) {
      const outlines = new Path2D()
      const highlight = new Path2D()
      for (let x = 0; x < cols; x++) {
        const i = y * stride + x * 2
        cell(outlines, nodes, i, stride)
        if (next && x > next.left && x <= next.left + next.cols && y > next.top && y <= next.top + next.rows) {
          cell(highlight, nodes, i, stride, true)
        }
      }
      ctx.fill(highlight)
      ctx.stroke(outlines)
    }
    return false
  }
  return { draw }
}
