import { createVoxelField } from "../variations/voxel-field"
import type { Frame, Panel } from "../variations/field"

function ramp(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

function pressure(): Panel {
  return { x: 0, y: 0, width: 0, height: 0, vx: 0, vy: 0, lift: 0, angle: 0 }
}

// Scroll remains native. The animated floor follows the actual dragged drawing,
// including its tilt, and aligns with the kitchen's 16 × 9 tile footprint.
export function mountPassage(root: HTMLElement, onSection: (field: boolean) => void) {
  const plan = root.querySelector<HTMLElement>("#plan")!
  const field = root.querySelector<HTMLElement>("#field")!
  const source = plan.querySelector<SVGGElement>("[data-floor]")!
  const slab = root.querySelector<SVGSVGElement>(".floor-layer")!
  const drawing = field.querySelector<SVGSVGElement>("[data-kitchen]")!
  const canvas = field.querySelector("canvas")!
  const media = matchMedia("(prefers-reduced-motion: reduce)")
  const events = new AbortController()
  const options = { passive: true, signal: events.signal }
  const frame: Frame = {
    width: 0, height: 0, bottom: 0, selected: 0, dpr: 1, dt: 1 / 60, time: 0,
    cursor: { x: 0, y: 0, strength: 0 }, panels: [pressure(), pressure()], reduced: media.matches,
  }
  let surface: ReturnType<typeof createVoxelField> | undefined
  let near = false
  let pointer = false
  let raf = 0
  let last = 0
  let dirty = true
  let top = 0
  let active = false

  function register() {
    const scene = field.getBoundingClientRect()
    const target = drawing.getBoundingClientRect()
    top = scene.top
    const progress = 1 - top / plan.offsetHeight
    const inField = top < innerHeight * .44
    if (active !== inField) {
      active = inField
      onSection(active)
    }
    const stacked = target.left < scene.width * .4
    const step = frame.reduced ? 1 : ramp(.015, .7, progress)
    const reveal = frame.reduced ? 1 : ramp(.64, .81, progress)
    const flight = !frame.reduced && step > 0 && progress < .81
    const origin = flight ? source.getScreenCTM() : null
    if (origin) {
      const scale = Math.hypot(origin.a, origin.b)
      const endScale = target.width / 560
      const mix = (a: number, b: number) => a + (b - a) * step
      const x = mix(origin.e, target.left + 17 * endScale)
      const y = mix(origin.f, target.top + 317 * endScale)
      const tilt = Math.atan2(origin.b, origin.a) * (1 - step)
      const zoom = mix(scale, 21 / 17 * endScale)
      slab.style.transform = `translate3d(${x}px,${y}px,0) rotate(${tilt}rad) scale(${zoom}) translateY(-64px)`
      slab.style.opacity = String(1 - reveal)
    } else {
      slab.style.opacity = "0"
    }
    source.style.opacity = !frame.reduced && step > 0 && progress < .986 ? ".12" : "1"
    plan.toggleAttribute("data-scrolled", progress > .035)
    field.toggleAttribute("data-arriving", reveal < .45)
    field.style.setProperty("--arrival", String(reveal))
    field.style.setProperty("--ink", String(frame.reduced ? 1 : ramp(stacked ? .52 : .25, .69, progress)))

    // The two pressure points in the voxel simulation are the front edge
    // of the floor and the exit path, in local canvas coordinates.
    const [floor, exit] = frame.panels
    floor.x = target.left + target.width * .54
    floor.y = target.top - top + target.height * .83
    floor.width = target.width * (.82 + .1 * reveal)
    floor.height = target.height * .38
    floor.lift = Number(field.dataset.released === "true")
    exit.x = frame.width * (stacked ? .86 : .13)
    exit.y = frame.height * (stacked ? .935 : .99)
    exit.width = frame.width * (stacked ? .48 : .67)
    exit.height = frame.height * (stacked ? .09 : .16)
    exit.lift = stacked ? .8 + floor.lift * .2 : floor.lift * .76
  }

  function request() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(paint)
  }
  function paint(ms: number) {
    raf = 0
    frame.reduced = media.matches
    if (dirty) {
      dirty = false
      register()
    }
    if (!near || top >= innerHeight || top + frame.height <= 0) {
      last = 0
      return
    }
    surface ??= createVoxelField(canvas)
    frame.dt = last ? Math.min(1 / 30, (ms - last) / 1000) : 1 / 60
    frame.time = ms / 1000
    last = ms
    const strength = pointer && !frame.reduced ? 1 : 0
    const d = strength - frame.cursor.strength
    frame.cursor.strength = frame.reduced || Math.abs(d) < .005 ? strength : frame.cursor.strength + d * .23
    if (surface.draw(frame) || frame.cursor.strength !== strength) request()
    else last = 0
  }
  function refresh() {
    dirty = true
    request()
  }
  function measure() {
    frame.width = canvas.clientWidth
    frame.height = frame.bottom = canvas.clientHeight
    frame.dpr = Math.min(devicePixelRatio, matchMedia("(pointer: coarse)").matches ? 1.5 : 2,
      Math.sqrt(4e6 / (frame.width * frame.height)))
    canvas.width = Math.round(frame.width * frame.dpr)
    canvas.height = Math.round(frame.height * frame.dpr)
    refresh()
  }
  function aim(e: PointerEvent) {
    if (!e.isPrimary || media.matches) return
    frame.cursor.x = e.clientX
    frame.cursor.y = e.clientY - top
    pointer = true
    request()
  }
  function leave() {
    pointer = false
    request()
  }
  const resize = new ResizeObserver(measure)
  resize.observe(field)
  resize.observe(plan)
  const visibility = new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting
    refresh()
  })
  visibility.observe(field)
  const gate = new MutationObserver(refresh)
  gate.observe(field, { attributes: true, attributeFilter: ["data-released"] })
  window.addEventListener("scroll", refresh, options)
  document.addEventListener("visibilitychange", refresh, options)
  media.addEventListener("change", refresh, options)
  field.addEventListener("pointermove", aim, options)
  field.addEventListener("pointerdown", aim, options)
  field.addEventListener("pointerleave", leave, options)
  field.addEventListener("pointercancel", leave, options)
  measure()
  return () => {
    events.abort()
    resize.disconnect()
    visibility.disconnect()
    gate.disconnect()
    cancelAnimationFrame(raf)
  }
}
