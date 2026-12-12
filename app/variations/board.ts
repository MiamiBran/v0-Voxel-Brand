import type { Frame, Panel, Variant } from "./field"
import { createGrid } from "./grid"
import { createVoxelField } from "./voxel-field"

interface Plate extends Panel {
  el: HTMLButtonElement
  homeX: number
  homeY: number
  rest: number
  targetX: number
  targetY: number
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

export function mountBoard(root: HTMLElement, variant: Variant) {
  const canvas = root.querySelector("canvas")!
  const header = root.querySelector("header")!
  const footer = root.querySelector("footer")!
  const readout = root.querySelector<HTMLElement>(".vb-datum")
  const media = window.matchMedia("(prefers-reduced-motion: reduce)")
  const surface = variant === "b" ? createVoxelField(canvas) : createGrid(canvas, variant)
  const events = new AbortController()
  const options = { signal: events.signal }
  const panels: Plate[] = Array.from(root.querySelectorAll<HTMLButtonElement>(".vb-panel"), (el, i) => {
    const rest = variant === "a" ? (i === 0 ? -.092 : -.028) : 0
    return { el, rest, angle: rest, width: 0, height: 0, vx: 0, vy: 0, lift: 0,
      x: 0, y: 0, targetX: 0, targetY: 0, homeX: 0, homeY: 0 }
  })
  const cursor = { x: 0, y: 0, strength: 0 }
  const frame: Frame = {
    width: 0, height: 0, time: 0, dpr: 1, dt: 1 / 60,
    reduced: media.matches, cursor, panels, selected: 0, bottom: 0,
  }
  let front = panels[0]
  let drag: { panel: Plate; id: number; dx: number; dy: number } | undefined
  let hovered = false
  let top = 0
  let bottom = 0
  let raf = 0
  let last = 0

  function request() {
    if (!raf) raf = requestAnimationFrame(tick)
  }

  function select(panel: Plate) {
    front = panel
    frame.selected = panels.indexOf(panel)
    for (const p of panels) p.el.toggleAttribute("data-front", p === panel)
    request()
  }

  function move(p: Plate, x: number, y: number) {
    const mx = p.width / 2 + p.height * Math.abs(p.rest) / 2 + 10
    const my = p.height / 2 + p.width * Math.abs(p.rest) / 2 + 9
    p.targetX = clamp(x, mx, frame.width - mx)
    p.targetY = clamp(y, top + my, bottom - my)
    request()
  }

  function measure() {
    frame.width = root.clientWidth
    frame.height = root.clientHeight
    frame.dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (frame.width * frame.height)))
    top = header.offsetHeight
    bottom = frame.height - footer.offsetHeight
    frame.bottom = bottom
    for (const p of panels) {
      const dx = p.targetX - p.homeX
      const dy = p.targetY - p.homeY
      p.homeX = p.el.offsetLeft
      p.homeY = p.el.offsetTop
      p.width = p.el.offsetWidth
      p.height = p.el.offsetHeight
      move(p, p.homeX + dx, p.homeY + dy)
      p.x = p.targetX
      p.y = p.targetY
      p.vx = p.vy = 0
    }
    canvas.width = Math.round(frame.width * frame.dpr)
    canvas.height = Math.round(frame.height * frame.dpr)
    request()
  }

  function tick(ms: number) {
    raf = 0
    const dt = last ? clamp((ms - last) / 1000, .001, 1 / 30) : 1 / 60
    last = ms
    frame.dt = dt
    frame.time = ms * .001
    frame.reduced = media.matches
    const strength = hovered && !frame.reduced ? 1 : 0
    cursor.strength += (strength - cursor.strength) * (1 - Math.exp(-dt * 22))
    let moving = Math.abs(cursor.strength - strength) > .002
    if (!moving || frame.reduced) cursor.strength = strength

    for (const p of panels) {
      const held = drag?.panel === p
      const dx = p.targetX - p.x
      const dy = p.targetY - p.y
      // Direct manipulation stays locked to the grip. Feed a low-pass
      // velocity to the surface so fast moves leave a continuous wake.
      const follow = held || frame.reduced ? 1 : 1 - Math.exp(-dt * 20)
      const filter = 1 - Math.exp(-dt * 17)
      p.vx += (clamp(dx * follow / dt, -2200, 2200) - p.vx) * filter
      p.vy += (clamp(dy * follow / dt, -2200, 2200) - p.vy) * filter
      p.x += dx * follow
      p.y += dy * follow
      const lift = held && !frame.reduced ? 1 : 0
      p.lift += (lift - p.lift) * filter
      const tilt = variant === "a" ? .055 : variant === "b" ? .022 : 0
      p.angle = p.rest + tilt * clamp(p.vx / 1400, -1, 1) * p.lift

      if (Math.abs(dx) + Math.abs(dy) > .05 || Math.abs(p.vx) + Math.abs(p.vy) > 1 || Math.abs(lift - p.lift) > .002) {
        moving = true
      } else {
        p.x = p.targetX
        p.y = p.targetY
        p.lift = lift
        p.vx = p.vy = 0
        p.angle = p.rest
      }
      p.el.style.transform = `translate3d(${p.x - p.homeX}px,${p.y - p.homeY}px,0) translate(-50%,-50%) rotate(${p.angle}rad) scale(${1 + p.lift * (readout ? 0 : .022)})`
    }

    if (readout) {
      const x = Math.round(front.x - front.width / 2)
      const y = Math.round(front.y - front.height / 2)
      const label = `X ${x}  Y ${y}`
      if (readout.textContent !== label) readout.textContent = label
      readout.style.transform = `translate3d(${Math.min(x + 20, frame.width - 122)}px,${Math.max(top + 3, y - 48)}px,0)`
    }
    if (surface.draw(frame) || moving) request()
    else last = 0
  }

  function updatePointer(e: PointerEvent) {
    if (!e.isPrimary) return
    cursor.x = e.clientX
    cursor.y = e.clientY
    hovered = cursor.y > top && cursor.y < bottom
    if (drag?.id === e.pointerId) move(drag.panel, cursor.x - drag.dx, cursor.y - drag.dy)
    else request()
  }

  function release(e?: PointerEvent) {
    if (e && !e.isPrimary) return
    if (drag) {
      const { panel, id } = drag
      drag = undefined
      panel.el.removeAttribute("data-dragging")
      if (panel.el.hasPointerCapture(id)) panel.el.releasePointerCapture(id)
    }
    if (e?.pointerType !== "mouse" || e.type === "pointercancel") hovered = false
    request()
  }

  for (const p of panels) {
    p.el.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0 || drag) return
      e.preventDefault()
      p.el.setPointerCapture(e.pointerId)
      p.el.focus({ preventScroll: true })
      drag = { panel: p, id: e.pointerId, dx: e.clientX - p.x, dy: e.clientY - p.y }
      p.el.setAttribute("data-dragging", "")
      select(p)
      updatePointer(e)
    }, options)
    p.el.addEventListener("lostpointercapture", e => {
      if (e.pointerId === drag?.id) release(e)
    }, options)
    p.el.addEventListener("focus", () => select(p), options)
    p.el.addEventListener("keydown", e => {
      if (drag || e.metaKey || e.ctrlKey || e.altKey) return
      const step = e.shiftKey ? 40 : 8
      switch (e.key) {
        case "ArrowUp": move(p, p.targetX, p.targetY - step); break
        case "ArrowRight": move(p, p.targetX + step, p.targetY); break
        case "ArrowDown": move(p, p.targetX, p.targetY + step); break
        case "ArrowLeft": move(p, p.targetX - step, p.targetY); break
        case "Home": move(p, p.homeX, p.homeY); break
        default: return
      }
      e.preventDefault()
    }, options)
  }

  root.querySelector(".vb-reset")!.addEventListener("click", () => {
    release()
    select(panels[0])
    for (const p of panels) move(p, p.homeX, p.homeY)
  }, options)
  root.addEventListener("pointermove", updatePointer, options)
  root.addEventListener("pointerdown", updatePointer, options)
  root.addEventListener("pointerleave", () => { hovered = false; request() }, options)
  window.addEventListener("pointerup", release, options)
  window.addEventListener("pointercancel", release, options)
  window.addEventListener("blur", () => release(), options)
  media.addEventListener("change", request, options)
  const observer = new ResizeObserver(measure)
  observer.observe(root)
  select(front)
  measure()
  return () => {
    events.abort()
    observer.disconnect()
    release()
    cancelAnimationFrame(raf)
    surface.dispose?.()
  }
}
