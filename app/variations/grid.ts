import type { Field, Frame, Panel } from "./field"

function gaussian(n: number) {
  return Math.exp(-n * n)
}

function footprint(p: Panel, intensity: number) {
  return {
    x: p.x, y: p.y,
    rx: p.width * .5, ry: p.height * .5,
    vx: Math.tanh(p.vx / 1300), vy: Math.tanh(p.vy / 1300),
    force: intensity + p.lift * .28,
  }
}

// The active instrument attracts the spring mesh toward its four corners.
export function createCadGrid(canvas: HTMLCanvasElement): Field {
  const ctx = canvas.getContext("2d", { alpha: false })!
  const paper = getComputedStyle(canvas).getPropertyValue("--paper").trim()
  let nodes = new Float32Array(0)
  let cols = 0
  let rows = 0
  let step = 0

  function draw({ width, height, panels, cursor, dt, dpr, reduced, selected, bottom }: Frame) {
    const active = panels[selected]
    const unit = Math.max(15, Math.min(width / 68, 30), Math.sqrt(width * height / 3800))
    const n = Math.ceil(width / unit) + 11
    const m = Math.ceil(height / unit) + 11
    const fresh = cols !== n || rows !== m || unit !== step
    if (fresh) {
      cols = n
      rows = m
      step = unit
      nodes = new Float32Array(cols * rows * 4)
    }
    const footprints = [
      footprint(panels[0], selected !== 0 ? .52 : 1),
      footprint(panels[1], selected === 1 ? 1 : .37),
    ]
    const radius = unit * 6.4
    const elapsed = Math.min(.033, dt)
    let moving = false
    for (let row = 0, i = 0; row < rows; row++) {
      const y = (row - 5) * step
      for (let col = 0; col < cols; col++, i += 4) {
        const x = (col - 5) * step
        let tx = x
        let ty = y
        let pinned = 0
        for (let j = 0; j < footprints.length; j++) {
          // Project the selected plate last, pinning its exact corners even
          // if the cursor or another plate is inside the magnetic field.
          const index = j ? selected : 1 - selected
          const p = footprints[index]
          const dx = x - p.x
          const dy = y - p.y
          // Each corner has a dense core and a softer long-range pull.
          const a = dx - Math.sign(dx) * p.rx
          const b = dy - Math.sign(dy) * p.ry
          const range = Math.min(radius * 1.22, p.rx * .7)
          const d2 = (a * a + b * b) / (range * range)
          const force = Math.min(.992, p.force * 1.06 * Math.exp(-d2 * .66))
          const fx = force * Math.min(1, Math.abs(dx) / (p.rx * .75))
          const fy = force * Math.min(1, Math.abs(dy) / (p.ry * .72))
          const wake = gaussian((dy - dx * .48) / radius) * gaussian((dx + p.rx * 1.75) / (width * .32)) * p.force
          tx += wake * (radius * .58 + p.vx * 55)
          ty += wake * (radius * .96 + p.vy * 55)
          tx += (x - a - tx) * fx
          ty += (y - b - ty) * fy
          pinned = Math.max(pinned, Math.min(fx, fy))
        }

        const mx = x - cursor.x
        const my = y - cursor.y
        const touch = (1 - pinned) * cursor.strength * Math.exp(-(mx * mx + my * my) / (radius * radius))
        tx += -.82 * mx * touch
        ty += -.82 * my * touch

        // Semi-implicit Euler. x, y, vx and vy are interleaved, avoiding
        // per-node allocations and any DOM reads during a drag.
        const ex = tx - nodes[i]
        const ey = ty - nodes[i + 1]
        const vx = nodes[i + 2] + (ex * 364 - nodes[i + 2] * 21) * elapsed
        const vy = nodes[i + 3] + (ey * 364 - nodes[i + 3] * 21) * elapsed
        if (!fresh && !reduced && (Math.abs(ex) + Math.abs(ey) > .04 || Math.abs(vx) + Math.abs(vy) > .45)) {
          nodes[i] += vx * elapsed
          nodes[i + 1] += vy * elapsed
          nodes[i + 2] = vx
          nodes[i + 3] = vy
          moving = true
        } else {
          nodes[i] = tx
          nodes[i + 1] = ty
          nodes[i + 2] = nodes[i + 3] = 0
        }
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, width, height)
    ctx.beginPath()
    for (let row = 0; row < rows; row++) trace(row * cols * 4, 4, cols)
    for (let col = 0; col < cols; col++) trace(col * 4, cols * 4, rows)
    ctx.lineWidth = .79
    ctx.strokeStyle = "#829da661"
    ctx.stroke()
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const x = active.x + side * active.width / 2
        const y = active.y + end * active.height / 2
        illuminate(x, y, radius * 1.96, "#a0ffdc")
        const glow = ctx.createRadialGradient(x, y, 0, x, y, unit * 2.1)
        glow.addColorStop(0, "#daffefed")
        glow.addColorStop(.24, "#7dfadb55")
        glow.addColorStop(1, "#62ffe400")
        ctx.fillStyle = glow
        ctx.fillRect(x - unit * 3, y - unit * 3, unit * 6, unit * 6)
      }
    }
    if (cursor.strength > .01) {
      ctx.globalAlpha = cursor.strength
      illuminate(cursor.x, cursor.y, radius * 1.5, "#adffe4")
      ctx.globalAlpha = 1
    }
    ruler(width, height, bottom - 12)
    guides(active, panels[1 - selected])
    return moving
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
    g.addColorStop(1, "#adffe400")
    ctx.strokeStyle = g
    ctx.stroke()
  }

  function ruler(w: number, h: number, baseline: number) {
    ctx.beginPath()
    const left = w < 650 ? 5 : 12
    ctx.moveTo(left, 0)
    ctx.lineTo(left, h)
    for (let y = 0; y < h; y += 10) {
      ctx.moveTo(left, y)
      ctx.lineTo(left + (y % 50 ? 4 : 11), y)
    }
    ctx.moveTo(0, baseline)
    ctx.lineTo(w, baseline)
    for (let x = 0; x < w; x += 10) {
      ctx.moveTo(x, baseline)
      ctx.lineTo(x, baseline + (x % 50 ? 4 : 10))
    }
    ctx.strokeStyle = "#e9f8f4ba"
    ctx.lineWidth = .9
    ctx.stroke()
  }

  function guides(p: Panel, other: Panel) {
    const x = p.x - p.width / 2
    const y = p.y - p.height / 2
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, y)
    ctx.lineTo(0, y)
    ctx.strokeStyle = "#ff741b"
    ctx.setLineDash([8, 5])
    ctx.lineWidth = 1.25
    ctx.stroke()
    ctx.setLineDash([])
    ctx.beginPath()
    ctx.moveTo(x - 14, y)
    ctx.lineTo(x + 14, y)
    ctx.moveTo(x, y - 14)
    ctx.lineTo(x, y + 14)
    ctx.moveTo(x + 19, y - 24)
    ctx.lineTo(x, y)
    ctx.stroke()
    // Check center alignment as two plates approach one another.
    if (p.lift > .01) {
      ctx.beginPath()
      ctx.strokeStyle = "#afffe9"
      if (Math.abs(p.x - other.x) < 14) {
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(p.x, other.y)
      }
      if (Math.abs(p.y - other.y) < 14) {
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(other.x, p.y)
      }
      ctx.stroke()
    }
  }
  return { draw }
}
