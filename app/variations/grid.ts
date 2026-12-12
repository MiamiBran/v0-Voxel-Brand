import type { Field, Frame, Panel } from "./field"

function gaussian(n: number) {
  return Math.exp(-n * n)
}

function footprint(p: Panel, intensity: number) {
  return {
    x: p.x, y: p.y,
    rx: p.width * .5, ry: p.height * .5,
    c: Math.cos(p.angle), s: Math.sin(p.angle),
    vx: Math.tanh(p.vx / 1300), vy: Math.tanh(p.vy / 1300),
    force: intensity + p.lift * .28,
  }
}

// The two grids share a spring mesh, but have different rest positions.
// A displaces the sheet around the whole plate. C pulls it into four poles.
export function createGrid(canvas: HTMLCanvasElement, variant: "a" | "c"): Field {
  const ctx = canvas.getContext("2d", { alpha: false })!
  const cad = variant === "c"
  // Read the sheet colors once. Plan inks use six-digit hex so each stroke
  // can carry its own alpha without changing the global drag intensity.
  const style = getComputedStyle(canvas)
  const paper = style.getPropertyValue("--paper").trim()
  const ink = style.getPropertyValue("--ink").trim()
  const rose = style.getPropertyValue("--rose").trim()
  let nodes = new Float32Array(0)
  let cols = 0
  let rows = 0
  let step = 0

  function draw({ width, height, panels, cursor, dt, dpr, reduced, selected, bottom, landing }: Frame) {
    const big = panels[0]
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
      footprint(big, cad && selected !== 0 ? .52 : 1),
      footprint(panels[1], cad && selected === 1 ? 1 : .37),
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
          const index = cad ? (j ? selected : 1 - selected) : j
          const p = footprints[index]
          const dx = x - p.x
          const dy = y - p.y
          if (cad) {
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
          } else {
            // A rounded rectangle in the sheet's own axes. Compression on
            // the leading side increases with velocity, then rings down.
            const u = dx * p.c + dy * p.s
            const v = dy * p.c - dx * p.s
            const edgeX = Math.max(0, Math.abs(u) - p.rx + step * 2.3)
            const edgeY = Math.max(0, Math.abs(v) - p.ry + step * 2.3)
            const bevel = Math.min(radius, p.ry * .46 + step)
            const edge = Math.exp(-(edgeX * edgeX + edgeY * edgeY) / (bevel * bevel))
            const swell = gaussian(u / p.rx) * gaussian(v / (p.ry + step * 2))
            const pressure = p.force * (.57 * edge + .43 * swell)
            const nx = u / p.rx, ny = v / p.ry
            // The sheet twists with the handle, the stretched top billows
            // above it and the bottom edge compresses against the paper.
            tx += pressure * (bevel * (nx + ny * .38) + radius * .66 * p.vx)
            ty += pressure * (bevel * (ny - nx * .38) + radius * (.66 * p.vy - .21))
            ty -= swell * p.force * bevel * .64 * gaussian((ny + 1) * 1.5)
            if (j === 0 && dx < 0) {
              const trail = (dy - p.ry * .88 + dx * .32) / radius
              const wave = gaussian((dx + p.rx * 1.78) / (p.rx * 1.54)) * Math.min(1, -dx / p.rx)
              const pull = radius * wave * gaussian(trail) * p.force
              tx += pull * .6
              ty -= pull * .94
            }
          }
        }

        // Keep the crest of the sheet in view as it approaches the top edge.
        if (!cad && ty < y && ty < radius * 3) {
          ty += (y - ty) * .32 * gaussian(ty / radius)
        }
        const mx = x - cursor.x
        const my = y - cursor.y
        const touch = (1 - pinned) * cursor.strength * Math.exp(-(mx * mx + my * my) / (radius * radius))
        tx += (cad ? -.82 : .68) * mx * touch
        ty += (cad ? -.82 * my : .68 * my - radius * .28) * touch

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
    if (landing) {
      // A tint under the mesh previews the snapped footprint while the
      // panel itself still follows the pointer between cells.
      ctx.save()
      ctx.translate(landing.x, landing.y)
      ctx.rotate(active.angle)
      ctx.fillStyle = rose + "1a"
      ctx.fillRect(-active.width / 2, -active.height / 2, active.width, active.height)
      ctx.restore()
    }
    ctx.beginPath()
    for (let row = 0; row < rows; row++) trace(row * cols * 4, 4, cols)
    for (let col = 0; col < cols; col++) trace(col * 4, cols * 4, rows)
    ctx.lineWidth = cad ? .79 : .86
    ctx.strokeStyle = cad ? "#829da661" : "#d7d7d466"
    ctx.stroke()
    if (cad) {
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
    } else illuminate(big.x, big.y, big.width, ink + "83")
    if (cursor.strength > .01) {
      ctx.globalAlpha = cursor.strength
      illuminate(cursor.x, cursor.y, radius * 1.5, cad ? "#adffe4" : rose + "db")
      ctx.globalAlpha = 1
    }
    if (cad) {
      ruler(width, height, bottom - 12)
      guides(active, panels[1 - selected])
    } else {
      registrationMarks()
      stressedLines()
      paperRail(width, height)
    }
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
    g.addColorStop(1, cad ? "#adffe400" : rose + "00")
    ctx.strokeStyle = g
    ctx.stroke()
  }

  function registrationMarks() {
    // Registration marks move with their intersections, even under load.
    ctx.beginPath()
    for (let row = 3; row < rows; row += 5) {
      for (let col = 4; col < cols; col += 5) {
        const i = (row * cols + col) * 4
        const x = nodes[i], y = nodes[i + 1]
        ctx.moveTo(x - 4, y)
        ctx.lineTo(x + 4, y)
        ctx.moveTo(x, y - 4)
        ctx.lineTo(x, y + 4)
      }
    }
    ctx.strokeStyle = ink + "61"
    ctx.lineWidth = .85
    ctx.stroke()
  }

  // Rose ink follows the folds where neighboring mesh lines bunch up.
  function stressedLines() {
    ctx.beginPath()
    const stride = cols * 4
    for (let row = 1; row < rows - 1; row++) {
      for (let col = 1; col < cols - 1; col++) {
        const i = (row * cols + col) * 4
        if (row % 3 === 0 && nodes[i + stride + 1] - nodes[i - stride + 1] < step * 1.12) {
          accent(i, 4)
        }
        if (col % 3 === 0 && nodes[i + 4] - nodes[i - 4] < step * 1.12) {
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
    ctx.strokeStyle = ink + "99"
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
