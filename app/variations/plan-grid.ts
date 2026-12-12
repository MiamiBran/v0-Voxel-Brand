import type { Field, Frame } from "./field"
import { flexPlan, origin, pitch, planFootprint, settlePlan, warpStrength } from "./plan-motion"

export function createPlanGrid(canvas: HTMLCanvasElement): Field {
  const ctx = canvas.getContext("2d", { alpha: false })!
  const style = getComputedStyle(canvas)
  const paper = style.getPropertyValue("--paper").trim()
  const ink = style.getPropertyValue("--ink").trim()
  const rose = style.getPropertyValue("--rose").trim()
  let rest = new Float32Array(0)
  let nodes = new Float32Array(0)
  let target = new Float32Array(0)
  let speed = new Float32Array(0)
  let cols = 0
  let rows = 0

  function draw(frame: Frame) {
    const { width, height, dpr, landing, panels, cursor } = frame
    // Leave room outside the viewport for the sheet to flex at the edges.
    const n = Math.ceil(width / pitch) + 15
    const m = Math.ceil(height / pitch) + 15
    const fresh = n !== cols || m !== rows
    if (fresh) {
      cols = n
      rows = m
      rest = new Float32Array(cols * rows * 2)
      nodes = warpStrength ? new Float32Array(rest.length) : rest
      if (warpStrength) {
        target = new Float32Array(rest.length)
        speed = new Float32Array(rest.length)
      }
      for (let y = 0, i = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          rest[i++] = origin + .5 + (x - 7) * pitch
          rest[i++] = origin + .5 + (y - 7) * pitch
        }
      }
    }

    const main = panels[0]
    const radius = Math.min(140, main.width * .35)
    const moving = warpStrength > 0 && updateMesh(frame, fresh, radius)

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, width, height)
    if (landing) {
      const area = planFootprint(landing)
      ctx.save()
      ctx.translate(landing.x, landing.y)
      ctx.rotate(landing.panel.angle)
      ctx.fillStyle = rose + "16"
      ctx.fillRect(origin + area.left * pitch - landing.x, origin + area.top * pitch - landing.y,
        area.cols * pitch, area.rows * pitch)
      ctx.restore()
    }

    ctx.beginPath()
    for (let row = 0; row < rows; row++) trace(row * cols * 2, 2, cols)
    for (let col = 0; col < cols; col++) trace(col * 2, cols * 2, rows)
    ctx.lineWidth = .86
    ctx.strokeStyle = "#5046471e"
    ctx.stroke()
    illuminate(main.x, main.y, main.width, "#4b394395")
    if (cursor.strength > .01) {
      ctx.globalAlpha = cursor.strength
      illuminate(cursor.x, cursor.y, radius * 1.25, rose + "a8")
      ctx.globalAlpha = 1
    }
    registrationMarks()
    if (warpStrength) stressedLines()
    paperRail(width, height)
    return moving
  }

  function updateMesh({ panels, cursor, reduced, dt }: Frame, fresh: boolean, radius: number) {
    target.set(rest)
    flexPlan(rest, target, panels[0], true, reduced)
    flexPlan(rest, target, panels[1], false, reduced)
    for (let i = 0; i < rest.length; i += 2) {
      // Keep the upper fold inside the sheet when a panel approaches the bar.
      const y = target[i + 1]
      if (y < rest[i + 1] && y < 3 * radius) {
        const depth = Math.max(0, rest[i + 1]) / (radius * .58)
        const hold = .24 + .76 / (1 + depth * depth * Math.sqrt(depth))
        target[i + 1] += (rest[i + 1] - y) * hold * Math.exp(-((y / radius - .15) ** 2))
      }
      if (!cursor.strength) continue
      const dx = rest[i] - cursor.x, dy = rest[i + 1] - cursor.y
      const touch = warpStrength * cursor.strength * Math.exp(-(dx * dx + dy * dy) / (radius * radius))
      target[i] += .35 * dx * touch
      target[i + 1] += (.35 * dy - radius * .13) * touch
    }

    if (fresh || reduced) {
      nodes.set(target)
      speed.fill(0)
      return false
    }
    return settlePlan(nodes, speed, target, dt)
  }

  function trace(start: number, stride: number, count: number) {
    ctx.moveTo(nodes[start], nodes[start + 1])
    for (let j = 1, i = start + stride; j < count - 1; j++, i += stride) {
      ctx.quadraticCurveTo(nodes[i], nodes[i + 1],
        (nodes[i] + nodes[i + stride]) / 2, (nodes[i + 1] + nodes[i + stride + 1]) / 2)
    }
  }

  function illuminate(x: number, y: number, r: number, color: string) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + "00")
    ctx.strokeStyle = g
    ctx.stroke()
  }

  function registrationMarks() {
    // Registration marks move with their intersections, even under load.
    ctx.beginPath()
    for (let row = 5; row < rows; row += 5) {
      for (let col = 2; col < cols; col += 5) {
        const i = (row * cols + col) * 2
        const x = nodes[i], y = nodes[i + 1]
        ctx.moveTo(x - 4, y)
        ctx.lineTo(x + 4, y)
        ctx.moveTo(x, y - 4)
        ctx.lineTo(x, y + 4)
      }
    }
    ctx.strokeStyle = ink + "76"
    ctx.lineWidth = .85
    ctx.stroke()
  }

  // Rose ink follows the folds where neighboring mesh lines bunch up.
  function stressedLines() {
    ctx.beginPath()
    const stride = cols * 2
    for (let row = 1; row < rows - 1; row++) {
      for (let col = 1; col < cols - 1; col++) {
        const i = (row * cols + col) * 2
        if (row % 3 === 0 && nodes[i + stride + 1] - nodes[i - stride + 1] < pitch * 1.12) {
          accent(i, 2)
        }
        if (col % 3 === 0 && nodes[i + 2] - nodes[i - 2] < pitch * 1.12) {
          accent(i, stride)
        }
      }
    }
    ctx.strokeStyle = rose + "78"
    ctx.lineWidth = 1
    ctx.stroke()
  }

  function accent(i: number, stride: number) {
    const x = nodes[i], y = nodes[i + 1]
    ctx.moveTo((x + nodes[i - stride]) / 2, (y + nodes[i - stride + 1]) / 2)
    ctx.quadraticCurveTo(x, y, (x + nodes[i + stride]) / 2, (y + nodes[i + stride + 1]) / 2)
  }

  function paperRail(w: number, h: number) {
    const x = w < 650 ? 7.5 : 15.5
    const size = w < 650 ? 5 : 8
    ctx.strokeStyle = ink + "d0"
    ctx.fillStyle = paper
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
    for (let y = 31.5; y < h; y += Math.max(90, h / 8.4)) {
      ctx.fillRect(x - size / 2, y - size / 2, size, size)
      ctx.strokeRect(x - size / 2, y - size / 2, size, size)
    }
  }

  return { draw }
}
