import type { Frame, Panel, Variant } from "./field"
import { createCadGrid } from "./grid"
import { createPlanGrid } from "./plan-grid"
import { landingAxis, slidePlan, type Slide } from "./plan-motion"
import { createVoxelField } from "./voxel-field"

interface Plate extends Panel {
  el: HTMLElement
  homeX: number
  homeY: number
  rest: number
  targetX: number
  targetY: number
  slide?: Slide
}

interface Drag {
  panel: Plate
  id: number
  pressX: number
  pressY: number
  originX: number
  originY: number
  snap: boolean
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

// The three editions have different resting layouts. Restore the reader’s
// moves relative to each layout and keep the same project on top.
export type BoardMemory = {
  front?: number
  offsets: Partial<Record<Variant, { x: number; y: number }[]>>
}

export function mountBoard(root: HTMLElement, variant: Variant, memory?: BoardMemory) {
  const canvas = root.querySelector("canvas")!
  const header = root.querySelector("header")!
  const footer = root.querySelector("footer")!
  const readout = root.querySelector<HTMLElement>(".vb-datum")
  const media = window.matchMedia("(prefers-reduced-motion: reduce)")
  const surface = { a: createPlanGrid, b: createVoxelField, c: createCadGrid }[variant](canvas)
  const events = new AbortController()
  const options = { signal: events.signal }
  const panels: Plate[] = Array.from(root.querySelectorAll<HTMLElement>(".vb-panel"), (el, i) => {
    const rest = variant === "a" ? (i === 0 ? -.092 : -.028) : 0
    const saved = memory?.offsets[variant]?.[i]
    return { el, rest, angle: rest, width: 0, height: 0, vx: 0, vy: 0, lift: 0,
      x: 0, y: 0, targetX: saved?.x ?? 0, targetY: saved?.y ?? 0, homeX: 0, homeY: 0 }
  })
  const cursor = { x: 0, y: 0, strength: 0 }
  const frame: Frame = {
    width: 0, height: 0, time: 0, dpr: 1, dt: 1 / 60,
    reduced: media.matches, cursor, panels, selected: 0, bottom: 0,
  }
  let front = panels[memory?.front ?? 0]
  let drag: Drag | undefined
  let over: Plate | undefined
  let hovered = false
  let top = 0
  let bottom = 0
  let raf = 0
  let last = 0
  let visible = true
  let offsetY = 0

  function request() {
    if (visible && !raf) raf = requestAnimationFrame(tick)
  }

  function select(panel: Plate) {
    front = panel
    frame.selected = panels.indexOf(panel)
    for (const p of panels) p.el.toggleAttribute("data-front", p === panel)
    request()
  }

  function margins(p: Plate) {
    const mx = p.width / 2 + p.height * Math.abs(p.rest) / 2 + 10
    const my = p.height / 2 + p.width * Math.abs(p.rest) / 2 + 9
    return { mx, my }
  }

  function move(p: Plate, x: number, y: number) {
    const { mx, my } = margins(p)
    p.targetX = clamp(x, mx, frame.width - mx)
    p.targetY = clamp(y, top + my, bottom - my)
    request()
  }

  function measure() {
    if (drag?.snap) release()
    frame.landing = undefined
    frame.width = root.clientWidth
    frame.height = root.clientHeight
    frame.dpr = Math.min(devicePixelRatio || 1, matchMedia("(pointer: coarse)").matches ? 1.5 : 2, Math.sqrt(5e6 / (frame.width * frame.height)))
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
      p.slide = undefined
      p.vx = p.vy = 0
    }
    // Assigning even the same dimensions clears the canvas. The initial
    // ResizeObserver notification can follow an already painted frame.
    const width = Math.round(frame.width * frame.dpr)
    const height = Math.round(frame.height * frame.dpr)
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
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
      const slide = variant === "a" && !frame.reduced && (!held || drag?.snap)
      const offset = slide && over === p && !drag ? 5 : 0
      const x = p.targetX + offset
      const y = p.targetY - offset
      const beforeX = p.x
      const beforeY = p.y
      if (slide) {
        slidePlan(p, x, y, ms)
      } else {
        p.slide = undefined
        const follow = held || frame.reduced ? 1 : 1 - Math.exp(-dt * 20)
        p.x += (x - p.x) * follow
        p.y += (y - p.y) * follow
      }
      // Use the visible panel's velocity so the sheet follows the easing.
      const filter = 1 - Math.exp(-dt * 17)
      p.vx += (clamp((p.x - beforeX) / dt, -2200, 2200) - p.vx) * filter
      p.vy += (clamp((p.y - beforeY) / dt, -2200, 2200) - p.vy) * filter
      const lift = held && !frame.reduced ? 1 : 0
      p.lift += (lift - p.lift) * filter
      const liftScale = variant === "b" ? .022 * p.lift : 0
      p.angle = p.rest + liftScale * clamp(p.vx / 1400, -1, 1)

      if (p.slide || Math.abs(x - p.x) + Math.abs(y - p.y) > .05 || Math.abs(p.vx) + Math.abs(p.vy) > 1 || Math.abs(lift - p.lift) > .002) {
        moving = true
      } else {
        p.x = x
        p.y = y
        p.lift = lift
        p.vx = p.vy = 0
        p.angle = p.rest
      }
      p.el.style.transform = `translate3d(${p.x - p.homeX}px,${p.y - p.homeY}px,0) translate(-50%,-50%) rotate(${p.angle}rad) scale(${1 + liftScale})`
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

  function landing(d: Drag, x: number, y: number) {
    const { mx, my } = margins(d.panel)
    return {
      panel: d.panel,
      x: landingAxis(d.originX, d.pressX, x, mx, frame.width - mx),
      y: landingAxis(d.originY, d.pressY, y, top + my, bottom - my),
    }
  }

  function updatePointer(e: PointerEvent) {
    if (!e.isPrimary) return
    cursor.x = e.clientX
    cursor.y = e.clientY - offsetY
    hovered = cursor.y > top && cursor.y < bottom
    if (drag?.id === e.pointerId) {
      const x = drag.originX + cursor.x - drag.pressX
      const y = drag.originY + cursor.y - drag.pressY
      if (drag.snap) {
        // The plate travels freely. Only its projected landing is constrained.
        drag.panel.targetX = x
        drag.panel.targetY = y
        frame.landing = landing(drag, cursor.x, cursor.y)
      } else {
        move(drag.panel, x, y)
        if (variant === "a") markFootprint(drag.panel)
      }
    }
    request()
  }

  function release(e?: PointerEvent) {
    if (e && (!e.isPrimary || (drag && drag.id !== e.pointerId))) return
    if (drag) {
      const { panel, id } = drag
      if (drag.snap) {
        const end = e?.type === "pointerup" ? landing(drag, e.clientX, e.clientY - offsetY)
          : { x: drag.originX, y: drag.originY }
        move(panel, end.x, end.y)
      }
      if (variant === "a") {
        if (e?.type === "pointerup" && drag.snap) markFootprint(panel)
        else frame.landing = undefined
      }
      drag = undefined
      panel.el.removeAttribute("data-dragging")
      if (panel.el.hasPointerCapture(id)) panel.el.releasePointerCapture(id)
    }
    if (e?.pointerType !== "mouse" || e.type === "pointercancel") hovered = false
    request()
  }

  function markFootprint(panel: Plate) {
    frame.landing = { panel, x: panel.targetX, y: panel.targetY }
  }

  for (const p of panels) {
    if (variant === "a") {
      p.el.addEventListener("pointerenter", e => {
        if (drag || e.pointerType !== "mouse") return
        over = p
        markFootprint(p)
        request()
      }, options)
      p.el.addEventListener("pointerleave", () => {
        if (over === p) over = undefined
        request()
      }, options)
    }
    const handle = p.el.querySelector<HTMLElement>("button.vb-handle") ?? p.el
    handle.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0 || drag) return
      const snap = variant === "a" && e.pointerType === "mouse"
      if (!snap) {
        e.preventDefault()
        handle.focus({ preventScroll: true })
      }
      p.el.setPointerCapture(e.pointerId)
      drag = {
        panel: p, id: e.pointerId, snap, pressX: e.clientX, pressY: e.clientY - offsetY,
        originX: snap ? p.targetX : p.x, originY: snap ? p.targetY : p.y,
      }
      over = undefined
      p.el.setAttribute("data-dragging", "")
      select(p)
      updatePointer(e)
    }, options)
    p.el.addEventListener("lostpointercapture", e => {
      if (e.pointerId === drag?.id) release(e)
    }, options)
    p.el.addEventListener("focusin", () => select(p), options)
    handle.addEventListener("keydown", e => {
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
      if (variant === "a") markFootprint(p)
      e.preventDefault()
    }, options)
  }

  root.querySelector(".vb-reset")!.addEventListener("click", () => {
    release()
    over = undefined
    frame.landing = undefined
    select(panels[0])
    if (memory) memory.offsets = {}
    for (const p of panels) move(p, p.homeX, p.homeY)
  }, options)
  root.addEventListener("pointermove", updatePointer, options)
  root.addEventListener("pointerdown", updatePointer, options)
  root.addEventListener("pointerleave", () => { hovered = false; request() }, options)
  window.addEventListener("pointerup", release, options)
  window.addEventListener("pointercancel", release, options)
  window.addEventListener("blur", () => { over = undefined; frame.landing = undefined; release() }, options)
  media.addEventListener("change", request, options)
  const observer = new ResizeObserver(measure)
  observer.observe(root)
  // The journey embeds the board in document flow. Keep pointer coordinates
  // local, and put the sheet to sleep when the reader reaches the next scene.
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) request()
    else {
      hovered = false
      over = undefined
      cancelAnimationFrame(raf)
      last = raf = 0
    }
  })
  visibility.observe(root)
  function align() {
    offsetY = root.getBoundingClientRect().top
    if (visible) request()
  }
  align()
  window.addEventListener("scroll", align, { ...options, passive: true })
  select(front)
  measure()
  // Paint before the view-transition snapshot so its canvas matches the text.
  if (memory) {
    cancelAnimationFrame(raf)
    tick(performance.now())
  }
  return () => {
    if (memory) {
      memory.front = frame.selected
      memory.offsets[variant] = panels.map(p => ({ x: p.targetX - p.homeX, y: p.targetY - p.homeY }))
    }
    events.abort()
    observer.disconnect()
    visibility.disconnect()
    release()
    cancelAnimationFrame(raf)
    surface.dispose?.()
  }
}
