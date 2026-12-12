import { createVoxelField } from "../variations/voxel-field"
import { createPlanGrid } from "../variations/plan-grid"
import { createCadGrid } from "../variations/grid"
import type { Frame, Panel, Variant } from "../variations/field"
import { camera, ramp } from "./floor-motion"

function symbolProjection(rect: DOMRect) {
  const scale = rect.width / 425
  return { a: scale, b: 0, c: 0, d: scale, e: rect.left, f: rect.top + rect.height / 2 + 8.375 * scale }
}

function pressure(): Panel {
  return { x: 0, y: 0, width: 0, height: 0, vx: 0, vy: 0, lift: 0, angle: 0 }
}

// The plan and the site have one native scroll height each. Hold the scene in
// view just during the move. Short screens can continue through it as usual.
export function mountPassage(root: HTMLElement, variant: Variant) {
  const plan = root.querySelector<HTMLElement>("#plan")!
  const field = root.querySelector<HTMLElement>("#field")!
  const world = field.querySelector<HTMLElement>(".field-world")!
  const source = plan.querySelector<SVGGElement>("[data-floor]")
  const symbol = plan.querySelector<SVGSVGElement>(".vb-main > svg")!
  const anchor = field.querySelector<HTMLElement>(".field-art")!
  const model = anchor.querySelector<HTMLElement>(".jr-cutaway")!
  const trace = field.querySelector<HTMLElement>(".jr-trace")!
  const canvas = field.querySelector("canvas")!
  const media = matchMedia("(prefers-reduced-motion: reduce)")
  const events = new AbortController()
  const options = { passive: true, signal: events.signal }
  const frame: Frame = {
    width: 0, height: 0, bottom: 0, selected: 0, dpr: 1, dt: 1 / 60, time: 0,
    cursor: { x: 0, y: 0, strength: 0 }, panels: [pressure(), pressure()], reduced: media.matches,
  }
  let surface: ReturnType<typeof createVoxelField> | undefined
  let pointer = false
  let raf = 0
  let last = 0
  let dirty = true
  let visible = false
  let offset = 0

  function register() {
    const top = field.getBoundingClientRect().top
    const h = plan.offsetHeight
    const p = 1 - top / h
    const moving = !frame.reduced && p > 0 && p < 1
    const rect = anchor.getBoundingClientRect()
    const localY = rect.top - world.getBoundingClientRect().top
    // The key and the CAD plate use a compact mark instead of the exploded
    // floor. Lift the model from the center of that same project symbol.
    const origin = moving ? source?.getScreenCTM() ?? symbolProjection(symbol.getBoundingClientRect()) : null
    const zoom = rect.width / 560

    offset = moving ? 0 : top
    visible = moving || (top < innerHeight && top + frame.height > 0)
    const enter = moving ? ramp(.19, .49, p) : 1
    const exit = moving ? ramp(.035, .26, p) : 0
    world.style.transform = moving ? "translate3d(0," + -top + "px,0)" : ""
    world.style.setProperty("--warmth", String(enter))
    world.style.setProperty("--edge", (localY + rect.height) + "px")
    anchor.inert = moving && p < .82
    world.style.setProperty("--reveal", String(moving ? ramp(.76, .95, p) : 1))
    const site = moving ? ramp(.48, .78, p) : 1
    world.style.setProperty("--site", String(site))
    world.style.setProperty("--bridge", String(moving ? ramp(.17, .4, p) : 1))
    world.style.setProperty("--equipment", String(moving ? ramp(.65, .82, p) : 1))
    plan.style.setProperty("--leaving", String(1 - exit))
    plan.style.setProperty("--secondary", String(moving ? 1 - ramp(.01, .145, p) : 1))
    plan.toggleAttribute("data-scrolled", p > .035)
    field.toggleAttribute("data-arriving", moving && p < .82)
    // Fade resting controls out of tab order as well as out of sight.
    plan.toggleAttribute("data-away", !frame.reduced && p >= .26)
    plan.toggleAttribute("data-departing", !frame.reduced && p >= .145)
    if (source) source.style.opacity = origin ? "0" : "1"
    model.style.opacity = String(origin && !source ? ramp(0, .11, p) : 1)
    const ready = field.dataset.released === "true"
    const [floor, lane] = frame.panels
    const end = { x: rect.left + 279.5 * zoom, y: localY + 306.66 * zoom, scale: zoom }
    const pose = origin ? camera(p, frame.width, h, origin, end) : { ...end, tilt: 0 }
    const pixels = 525 * pose.scale
    model.style.transform = origin
      ? "translate3d(" + (pose.x - rect.left) + "px," + (pose.y - localY) + "px,0) rotate(" +
        pose.tilt + "rad) scale(" + pose.scale / zoom + ") translate(-49.910714%, -75.718519%)"
      : ""
    trace.style.opacity = String(moving ? ramp(.225, .34, p) * (1 - ramp(.5, .6, p)) : 0)
    // Project the center of the ladder bay, including the lift of its middle row.
    const lift = ready ? 0 : 24 * (1 - site)
    const target = pose.y + (17.92 - lift) * pose.scale
    trace.style.left = (pose.x + 21 * pose.scale) + "px"
    trace.style.top = target + "px"
    trace.style.setProperty("--drop", Math.max(0, Math.min(target - 135, pixels * .1 + h * .1)) + "px")
    floor.x = pose.x
    floor.y = pose.y
    floor.width = pixels
    floor.height = pixels * .28
    // Front of the four-tile scaffold bay, in the same projection as the floor.
    lane.x = pose.x + 73.5 * pose.scale
    lane.y = pose.y + 49 * pose.scale
    lane.width = 84 * pose.scale
    lane.height = 105 * pose.scale
    lane.lift = ready ? 0 : 1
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
    if (!visible) {
      last = 0
      return
    }
    surface ??= variant === "a" ? createPlanGrid(canvas) : variant === "b"
      ? createVoxelField(canvas, "kitchen") : createCadGrid(canvas)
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
    const width = Math.round(frame.width * frame.dpr)
    const height = Math.round(frame.height * frame.dpr)
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    refresh()
  }
  function aim(e: PointerEvent) {
    if (!e.isPrimary || media.matches) return
    frame.cursor.x = e.clientX
    frame.cursor.y = e.clientY - offset
    pointer = true
    request()
  }
  function leave() {
    pointer = false
    request()
  }
  // Only the explicit tour link sets a pace. Native scrolling, the index
  // links and reduced motion remain independent of the tour.
  let tour = 0
  function stopTour() {
    cancelAnimationFrame(tour)
    tour = 0
  }
  function follow(e: MouseEvent) {
    if (media.matches || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    stopTour()
    const start = performance.now()
    const from = window.scrollY
    if (location.hash !== "#field") history.pushState(null, "", "#field")
    function advance(now: number) {
      const time = Math.min(1, (now - start) / 1750)
      // Give the marked tiles time to register before the equipment arrives.
      const progress = time < .45 ? .42 * ramp(0, .45, time) : .42 + .58 * ramp(.45, 1, time)
      window.scrollTo({ top: from + (plan.offsetHeight - from) * progress, behavior: "instant" })
      register()
      tour = time < 1 ? requestAnimationFrame(advance) : 0
      if (!tour) field.focus({ preventScroll: true })
    }
    tour = requestAnimationFrame(advance)
  }
  plan.querySelector<HTMLAnchorElement>(".vb-work")!.addEventListener("click", follow, { signal: events.signal })
  for (const action of ["wheel", "pointerdown", "touchstart", "keydown", "popstate", "resize"]) {
    window.addEventListener(action, stopTour, options)
  }
  media.addEventListener("change", stopTour, options)
  const resize = new ResizeObserver(measure)
  resize.observe(world)
  resize.observe(plan)
  resize.observe(anchor)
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
  cancelAnimationFrame(raf)
  paint(performance.now())
  return () => {
    surface?.dispose?.()
    stopTour()
    events.abort()
    resize.disconnect()
    gate.disconnect()
    cancelAnimationFrame(raf)
  }
}
