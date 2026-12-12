import type { Field, Frame, Panel } from "./field"

// Cache the ceramic material once. Every column is a cropped section of a long
// prism. This keeps gradients, paths and specular edges out of the frame loop.
const TILE = 80
const DEPTH = TILE * 6
const COUNT = 96
const PITCH = 0.213

function clamp(t: number) {
  return Math.max(0, Math.min(t, 1))
}

function makeAtlas() {
  const atlas = document.createElement("canvas")
  atlas.width = TILE * 16
  atlas.height = DEPTH * (COUNT / 16)
  const g = atlas.getContext("2d")!
  const tones = [
    [0, 255, 237, 191],
    [20, 255, 219, 182],
    [32, 253, 178, 138],
    [52, 249, 83, 42],
    [62, 248, 54, 8],
    [79, 255, 152, 4],
    [92, 255, 231, 43],
    [96, 255, 251, 153],
  ]

  for (let n = 0; n < COUNT; n++) {
    const stop = tones.findIndex(([i]) => i > n)
    const a = tones[stop - 1]
    const b = tones[stop]
    const t = (n - a[0]) / (b[0] - a[0])
    const contrast = Math.min(1, n / 20)
    const color = (shade: number, white = 0) => {
      const component = (i: number) => {
        const base = a[i] + (b[i] - a[i]) * t
        return base + contrast * ((shade - 1) * base + white)
      }
      return `rgb(${component(1)},${component(2)},${component(3)})`
    }
    g.setTransform(TILE, 0, 0, TILE, (n % 16) * TILE, Math.floor(n / 16) * DEPTH)
    g.beginPath()
    g.moveTo(0, 6)
    g.lineTo(0, .27)
    g.quadraticCurveTo(0, .21, .06, .18)
    g.lineTo(.46, .014)
    g.quadraticCurveTo(.5, 0, .54, .014)
    g.lineTo(.94, .18)
    g.quadraticCurveTo(1, .21, 1, .27)
    g.lineTo(1, 6)
    const faces = g.createLinearGradient(0, 0, 1, 0)
    faces.addColorStop(0, color(.87))
    faces.addColorStop(.05, color(.99, 14))
    faces.addColorStop(.11, color(1))
    faces.addColorStop(.45, color(.94))
    faces.addColorStop(.49, color(1, 12))
    faces.addColorStop(.54, color(.86))
    faces.addColorStop(.9, color(.71))
    faces.addColorStop(1, color(.86))
    g.fillStyle = faces
    g.fill()
    const shade = g.createLinearGradient(0, .34, 0, 3.8)
    shade.addColorStop(0, "rgba(92,24,0,0)")
    shade.addColorStop(.23, `rgba(113,28,0,${.2 * contrast})`)
    shade.addColorStop(1, `rgba(73,12,0,${.66 * contrast})`)
    g.fillStyle = shade
    g.fill()

    g.beginPath()
    g.moveTo(.07, .18)
    g.lineTo(.45, .019)
    g.quadraticCurveTo(.5, .002, .55, .019)
    g.lineTo(.93, .18)
    g.quadraticCurveTo(1.02, .216, .93, .255)
    g.lineTo(.56, .419)
    g.quadraticCurveTo(.5, .445, .44, .419)
    g.lineTo(.07, .255)
    g.quadraticCurveTo(-.02, .216, .07, .18)
    const cap = g.createLinearGradient(0, .11, 0, .445)
    cap.addColorStop(0, color(1, 12))
    cap.addColorStop(.75, color(1, 29))
    cap.addColorStop(1, color(1, 77))
    g.fillStyle = cap
    g.fill()
    g.lineWidth = .021
    g.strokeStyle = `rgba(255,255,229,${.58 * contrast})`
    g.stroke()
    g.fillStyle = `rgba(255,255,255,${.92 * contrast})`
    g.fillRect(.438, .39, .064, .026)
  }
  return atlas
}

function bell(x: number) {
  return Math.exp(-x * x)
}

// The back edge of the ridge projects upward as its columns extend, so the
// pressure footprint is centered just below the screen-space panel.
function footprint(p: Panel, size: number) {
  const dx = clamp(Math.abs(p.vx) / 1250) * Math.sign(p.vx)
  const dy = clamp(Math.abs(p.vy) / 1250) * Math.sign(p.vy)
  return {
    x: p.x - dx * size,
    y: p.y + size * 2.2 - dy * size,
    rx: p.width * .53 + size,
    ry: p.height * .62 + size * 1.6,
    force: 1 + p.lift * .17 + .19 * Math.hypot(dx, dy),
  }
}

// Press the ceramic surface around the projected kitchen, leaving an aisle
// out from the ladder feet. The button and the terrain share the same hold.
function kitchenPressure(x: number, y: number, size: number, floor: Panel, lane: Panel) {
  const u = (x - floor.x) / (floor.width * .55)
  const v = (y - floor.y + (x - floor.x) * .17 - size * 1.5) / (floor.height * .73)
  const rim = bell((Math.sqrt(u * u + v * v) - 1) * 2.25)
  const down = (y - lane.y) / lane.height
  const across = (x - lane.x - (y - lane.y) * 1.4) / (lane.width + size)
  const corridor = bell(across * 1.4) * bell((down - .3) * .95)
  const shoulder = bell((v - 1 + u * .65) * 1.35) * clamp(-u)
  const bed = .88 * rim + .69 * shoulder
  return bed * (1 - corridor) + corridor * lane.lift * 1.18
}

export function createVoxelField(canvas: HTMLCanvasElement, scene: "study" | "kitchen" = "study"): Field {
  const ctx = canvas.getContext("2d", { alpha: false })!
  const atlas = makeAtlas()
  let heights = new Float32Array(0)
  let speeds = new Float32Array(0)
  let noise = new Float32Array(0)
  let columns = 0

  function draw({ width, height, dpr, cursor, panels, dt, reduced }: Frame) {
    // Bound the cell count on tall and ultra-wide displays. The extra rows
    // let crests rise into the frame from below the bottom edge.
    const size = Math.max(12, Math.min(44, width / 46, height / 24), Math.sqrt(width * height / 1750))
    const pitch = size * PITCH
    const cols = Math.ceil(width / size) + 2
    const rows = Math.ceil(height / pitch) + 22
    const fresh = cols !== columns || heights.length !== rows * cols
    if (fresh) {
      columns = cols
      heights = new Float32Array(cols * rows)
      speeds = new Float32Array(cols * rows)
      noise = Float32Array.from(heights, (_, i) => {
        const f = Math.sin(i * 371.37) * 43758.5453
        return f - Math.floor(f)
      })
    }

    const main = footprint(panels[0], size)
    const sub = footprint(panels[1], size)
    const subForce = (.11 + panels[1].lift * .62) * sub.force
    const step = Math.min(1 / 30, dt)
    const pointerRadius = Math.max(size * 3.6, 54)
    let moving = false
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = "#ffedbf"
    ctx.fillRect(0, 0, width, height)
    for (let row = 0; row < rows; row++) {
      const y = row * pitch
      const atmosphere = clamp((y / height - .21) * 4.3)
      const depth = atmosphere * atmosphere * (3 - 2 * atmosphere)
      const stagger = (row % 2) * .5
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col
        const x = (col - .5 + stagger) * size
        const px = x - main.x
        const py = y - main.y
        const u = px / main.rx
        const v = (py + px * .19) / main.ry
        const dist = Math.sqrt(u * u + v * v)
        const rim = bell((dist - 1.09) * 3.4)
        const wake = bell((py + px * .47 - size * 1.5) / (size * 5.5)) * clamp(-u)
        const primary = main.force * (
          (.81 * rim + .26 * bell(dist * .76)) * clamp(.65 - .55 * u) +
          .55 * wake * (1 - .75 * rim)
        )
        const sx = (x - sub.x) / sub.rx
        const sy = (y - sub.y) / sub.ry
        const secondary = bell((Math.sqrt(sx * sx + sy * sy) - 1) * 2.4)
        const mx = (x - cursor.x) / pointerRadius
        const my = (y - cursor.y - size * 1.45) / pointerRadius
        const touch = cursor.strength * Math.exp(-mx * mx - my * my)
        const bed = scene === "kitchen"
          ? kitchenPressure(x, y, size, panels[0], panels[1])
          : primary + secondary * subForce
        const target = Math.min(1.32, bed + touch * .78)

        // One underdamped mass per column. A fast sweep leaves a wave that
        // continues to move when the pointer and both panels stop.
        if (fresh || reduced) {
          heights[i] = target
          speeds[i] = 0
        } else {
          const speed = speeds[i] + ((target - heights[i]) * 252 - speeds[i] * 14) * step
          if (Math.abs(speed) > .007 || Math.abs(target - heights[i]) > .001) {
            heights[i] += speed * step
            speeds[i] = speed
            moving = true
          } else {
            heights[i] = target
            speeds[i] = 0
          }
        }

        const pressure = Math.max(0, heights[i])
        const grain = noise[i]
        const diagonal = (y + x * .45) / size
        const terraces = bell((diagonal - height * 1.14 / size) / 3.7)
        const relief = terraces * (.62 + grain) + .38 * rim + .41 * secondary
        const lift = pressure * (1.74 + grain * 1.49) + depth * (relief + .084 * grain)
        const top = y - lift * size
        if (top > height) continue
        const tone = Math.max(0, Math.min(COUNT - 1, Math.round(
          depth * (18 + grain * 3) + pressure * (70 + grain * 5)
        )))
        if (tone === 0) continue
        const length = Math.min(6, lift + .78)
        ctx.drawImage(atlas, tone % 16 * TILE, Math.floor(tone / 16) * DEPTH, TILE, length * TILE,
          x - size / 2, top, size, length * size)
      }
    }
    return moving
  }
  return { draw }
}
