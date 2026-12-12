import type { Field, Frame } from "./field"
import { planFootprint, planGrid } from "./plan-motion"

export function createPlanGrid(canvas: HTMLCanvasElement): Field {
  const ctx = canvas.getContext("2d", { alpha: false })!
  const style = getComputedStyle(canvas)
  const paper = style.getPropertyValue("--paper").trim()
  const ink = style.getPropertyValue("--ink").trim()
  const rose = style.getPropertyValue("--rose").trim()
  let grid = planGrid(0)
  let outlines = new Path2D()
  let firstRow = 0
  let lastRow = 0
  let previous: ReturnType<typeof planFootprint> | undefined
  let viewport = ""

  function cell(path: Path2D, col: number, row: number) {
    const { inset, pitch } = grid
    path.roundRect(inset + col * pitch, inset + row * pitch, pitch, pitch, pitch * .266)
  }

  function draw({ width, top, bottom, height, dpr, landing }: Frame) {
    const size = `${width}/${height}/${top}/${bottom}/${dpr}`
    const resized = viewport !== size
    if (resized) {
      viewport = size
      grid = planGrid(width)
      firstRow = Math.ceil((top - grid.inset) / grid.pitch)
      lastRow = Math.floor((bottom - grid.inset) / grid.pitch)
      outlines = new Path2D()
      for (let row = firstRow; row < lastRow; row++) {
        for (let col = 0; col < grid.columns; col++) cell(outlines, col, row)
      }
    }

    // Only a cell crossing changes the paper. The panel can finish its
    // entire 200 ms slide without repainting a single outline.
    const next = landing && planFootprint(grid, landing)
    if (!resized && next?.left === previous?.left && next?.top === previous?.top &&
        next?.cols === previous?.cols && next?.rows === previous?.rows) return false
    previous = next

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, width, height)
    if (next) {
      const highlight = new Path2D()
      const bottomEdge = Math.min(lastRow, next.top + next.rows)
      const rightEdge = Math.min(grid.columns, next.left + next.cols)
      for (let row = Math.max(firstRow, next.top); row < bottomEdge; row++) {
        for (let col = Math.max(0, next.left); col < rightEdge; col++) cell(highlight, col, row)
      }
      ctx.fillStyle = rose + "1a"
      ctx.fill(highlight)
    }
    ctx.strokeStyle = ink + (grid.pitch < 36 ? "35" : "4d")
    ctx.lineWidth = 1
    ctx.stroke(outlines)
    return false
  }
  return { draw }
}
