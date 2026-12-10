"use client"

import {
  createContext,
  type CSSProperties,
  type MouseEventHandler,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { createPortal, flushSync, preload } from "react-dom"
import { followSheetLink } from "./proof-address"
import "./reality-engine.css"

export type Reality = "plan" | "field" | "systems"

const NEXT: Record<Reality, Reality> = { plan: "field", field: "systems", systems: "plan" }
const LABEL: Record<Reality, string> = { plan: "PLAN", field: "FIELD", systems: "SYSTEM" }
const WIPE_MS = 330

export type RealitySwitchHandler = MouseEventHandler<HTMLButtonElement>
const RealityContext = createContext<{ reality: Reality; cycleReality: RealitySwitchHandler } | null>(null)

export function useReality() {
  const context = useContext(RealityContext)
  if (!context) throw new Error("useReality requires a RealityProvider.")
  return context
}

function SiteClock() {
  const [times, setTimes] = useState({ site: "--:--:--", local: "--:--:--" })
  useEffect(() => {
    const format = (timeZone?: string) => new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZone,
    })
    const local = format()
    const site = format("America/New_York")
    const tick = () => {
      const now = new Date()
      setTimes({ site: site.format(now), local: local.format(now) })
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const sameTime = times.local === times.site
  return (
    <div data-shared={sameTime} className="reality-clock" role="timer" aria-label="Local and Eastern site time">
      {!sameTime && <span className="reality-clock__local"><abbr title="Viewer’s local time">Local</abbr> <b>{times.local}</b></span>}
      <span className="reality-clock__site"><span className="clock-site-long">{sameTime ? "Local + site / " : "Site / "}</span>{sameTime && <span className="clock-local-short">Local · </span>}<abbr title="America/New_York">ET</abbr> <b>{times.site}</b></span>
    </div>
  )
}

function VoxelMark() {
  return (
    <span className="reality-cube" aria-hidden="true">
      <span className="reality-cube__body">
        {["front", "back", "right", "left", "top", "bottom"].map((face) => (
          <i key={face} className={`reality-cube__${face}`} />
        ))}
      </span>
    </span>
  )
}

function ScrambleLabel({ label, switching }: { label: string; switching: boolean }) {
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    if (!switching) return
    let step = 0
    const timer = window.setInterval(() => {
      step += 1
      setFrame(step)
      if (step >= label.length) window.clearInterval(timer)
    }, 38)
    return () => {
      window.clearInterval(timer)
      setFrame(0)
    }
  }, [label, switching])
  const marks = "X/|+÷—"
  return switching
    ? Array.from(label, (letter, i) => i < frame ? letter : marks[(i + frame) % marks.length]).join("")
    : label
}

function RealityBar({ switching, onOpenIndex }: { switching: boolean; onOpenIndex?: () => void }) {
  const { reality, cycleReality } = useReality()
  return (
    <header className="reality-bar">
      <a className="reality-wordmark" href="#reality-sheet" onClick={followSheetLink} aria-label="Brandon Bartlett, back to cover">
        <svg viewBox="0 0 32 32" className="reality-wordmark__symbol" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="m11 6 5-3 5 3-5 3zM6 13l10-5 10 5-10 5zM3 20l13-6 13 6-13 6z"/>
          <path d="m2 26 14 6 14-6" stroke="var(--reality-accent)"/>
        </svg>
        <span className="reality-wordmark__name">Brandon <span>Bartlett</span></span>
      </a>
      <button type="button" className="reality-switch" onClick={cycleReality}
        aria-label={`Change reality. Current ${LABEL[reality]}.`}>
        <VoxelMark />
        <span className="reality-switch__label">CHANGE REALITY</span>
        <span className="reality-switch__mode" aria-hidden="true">
          <ScrambleLabel label={LABEL[reality]} switching={switching} />
        </span>
      </button>
      <div className="reality-bar__end">
        <SiteClock />
        {onOpenIndex && <button className="reality-index-key" type="button" aria-label="Open drawing index"
          aria-haspopup="dialog" onClick={event => { event.currentTarget.focus({ preventScroll: true }); onOpenIndex() }}>
          <span>Index</span>
          <svg viewBox="0 0 18 18" width="18" height="18" fill="none" aria-hidden="true">
            <path d="M1 4h12m-9 5h13M1 14h12" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        </button>}
      </div>
      <span className="sr-only" role="status" aria-atomic="true">{LABEL[reality]} reality</span>
    </header>
  )
}

function SystemCrosshair() {
  const line = useRef<HTMLDivElement>(null)
  const value = useRef<HTMLElement>(null)
  const scale = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px) and (pointer: fine)")
    let frame = 0
    let y = 0
    const paint = () => {
      frame = 0
      if (!line.current || !value.current || !scale.current) return
      const bounds = scale.current.getBoundingClientRect()
      const metres = Math.min(70, Math.max(0, (y - bounds.top) / bounds.height * 70))
      line.current.style.transform = `translateY(${y}px)`
      line.current.hidden = false
      value.current.textContent = `Y ${metres.toFixed(1)}m`
    }
    const move = (event: PointerEvent) => {
      if (!query.matches) return
      y = event.clientY
      if (!frame) frame = requestAnimationFrame(paint)
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", move)
    }
  }, [])
  return (
    <>
      <div ref={scale} className="reality-depth-scale">
        {Array.from({ length: 8 }, (_, i) => <span key={i}>{i * 10}m</span>)}
      </div>
      <div ref={line} hidden className="reality-crosshair"><b ref={value} /></div>
    </>
  )
}

function DraftingSurface({ reality }: { reality: Reality }) {
  return (
    <div className="reality-surface" data-grid={reality} aria-hidden="true">
      {reality === "field" && (
        <svg className="reality-field-datums" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="field-column-lines" width="320" height="340" patternUnits="userSpaceOnUse">
              <path d="M45 0V340 M0 110H320" strokeDasharray="18 5 3 5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#field-column-lines)" stroke="none" />
          <svg x="100%" width="26" height="100%" overflow="visible">
            {["A", "B", "C", "D"].map((letter, i) => (
              <svg key={letter} x="-25" y={18 + i*22 + "%"} width="24" height="24" viewBox="-12 -12 24 24" className="reality-column-bubble">
                <circle r="9" /><text y="3" textAnchor="middle">{letter}</text>
              </svg>
            ))}
          </svg>
        </svg>
      )}
      {reality === "systems" && (
        <>
          <svg className="reality-rings" viewBox="-290 -290 580 580" fill="none">
            <circle r="260"/><circle r="202" strokeDasharray="2 6"/><circle r="156"/>
            <path d="M-282 0h564 M0-282v564" strokeDasharray="12 4 2 4"/>
          </svg>
          <SystemCrosshair />
        </>
      )}
    </div>
  )
}

function InkWipe({ ink }: { ink: string }) {
  return (
    <div className="reality-wipe" style={{ color: ink }} aria-hidden="true">
      <div className="reality-wipe__shutter" />
      <svg className="reality-wipe__edge" viewBox="0 0 80 1000" preserveAspectRatio="none" focusable="false">
        <defs>
          <filter id="reality-ink-displace" x="-50%" y="-5%" width="200%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.001 0.055" numOctaves="1" seed="7" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" xChannelSelector="R" yChannelSelector="G" scale="40" />
          </filter>
          <pattern id="reality-scanlines" width="50" height="8" patternUnits="userSpaceOnUse">
            <path d="M0 1h42m-34 1.3h20" stroke="currentColor" strokeWidth="1.6" />
          </pattern>
        </defs>
        <g filter="url(#reality-ink-displace)" fill="currentColor">
          <path d="M29 -10h8v1020h-8z M43 -10h1v1020h-1z" />
          <path d="M4 110h59v3H4zm10 215h39v10H14zm-9 346h72v3H5zm1 195h49v6H6z"/>
        </g>
        <path fill="url(#reality-scanlines)" d="M2 0h26v1000H2z" />
      </svg>
    </div>
  )
}

// The same drawing must stay on the reading line even when type wraps in a
// different edition. Use the white space between preceding sheets first. If a
// very narrow viewport runs out of space, retain the subject by scrolling.
function readingAnchor(sheet: HTMLElement, atBottom: boolean) {
  if (atBottom) return sheet.querySelector<HTMLElement>(".footer-docket")
  const top = sheet.querySelector(".reality-bar")?.getBoundingClientRect().bottom ?? 0
  const line = top + Math.min(54, window.innerHeight * .1)
  let nearest: HTMLElement | null = null
  let distance = Infinity
  for (const mark of sheet.querySelectorAll<HTMLElement>("main :is(h1,h2,h3,.proof-workbench,.method-record,.operating-steps,.study-index), .footer-head")) {
    const rect = mark.getBoundingClientRect()
    if (!rect.height || rect.top > window.innerHeight || rect.bottom < top) continue
    const gap = Math.abs(rect.top - line)
    if (gap < distance) { nearest = mark; distance = gap }
  }
  return nearest
}

function registerReadingLine(sheet: HTMLElement, anchor: HTMLElement, documentTop: number) {
  const sheets = [...sheet.querySelectorAll<HTMLElement>("main > .sheet-section")]
  const current = anchor.closest(".sheet-section")
  const index = current ? sheets.indexOf(current as HTMLElement) : sheets.length
  const before = sheets.slice(0, Math.max(0, index))
  for (const panel of sheets) panel.style.removeProperty("--edition-spacing")
  const shift = documentTop - (anchor.getBoundingClientRect().top + window.scrollY)
  if (Math.abs(shift) < 1 || !before.length) return

  // Reserve a visible gutter between sheets when absorbing extra lines of type.
  const room = before.map((panel, i) => {
    const next = sheets[i + 1]
    const lower = parseFloat(getComputedStyle(panel).paddingBottom)
    const upper = next ? parseFloat(getComputedStyle(next).paddingTop) : 0
    return Math.max(0, lower + upper - 18)
  })
  const totalRoom = room.reduce((sum, n) => sum + n, 0)
  const amount = Math.max(shift, -totalRoom)
  before.forEach((panel, i) => {
    const weight = amount >= 0 ? 1 / before.length : room[i] / (totalRoom || 1)
    panel.style.setProperty("--edition-spacing", (amount * weight) + "px")
  })
}

type NativeTransition = { ready: Promise<void>; finished: Promise<void>; skipTransition: () => void }
type Wipe = { ink: string; dialog?: HTMLDialogElement }

export function RealityProvider({ children, onOpenIndex }: { children: ReactNode; onOpenIndex?: () => void }) {
  // Load both display faces with the initial sheet. The first change of reality
  // then uses the same glyph metrics as subsequent switches.
  preload("/fonts/reality/instrument-serif-latin-400-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  preload("/fonts/reality/space-grotesk-latin-600-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  const [reality, setReality] = useState<Reality>("plan")
  const [wipe, setWipe] = useState<Wipe | null>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const pending = useRef(0)
  const timer = useRef(0)
  const footerRegistration = useRef(0)
  const native = useRef<NativeTransition | null>(null)
  const wipeScrollY = useRef<number | null>(null)
  const switchButton = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    // Native view transitions can route a repeat press to the document root.
    // WebKit delivers the pointer pair without a click. Keep normal button
    // activation for both engines when that press stays on its original switch.
    let press: { id: number; x: number; y: number; button: HTMLButtonElement } | null = null
    function contains(button: HTMLButtonElement, event: PointerEvent) {
      const box = button.getBoundingClientRect()
      return event.clientX >= box.left && event.clientX < box.right &&
        event.clientY >= box.top && event.clientY < box.bottom
    }
    function down(event: PointerEvent) {
      const button = switchButton.current
      if (!native.current || event.target !== document.documentElement || !event.isPrimary ||
          event.button !== 0 || !button?.isConnected || button.disabled || !contains(button, event)) return
      if (document.querySelector("dialog:modal") && !button.closest("dialog:modal")) return
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, button }
      document.documentElement.setPointerCapture(event.pointerId)
    }
    function move(event: PointerEvent) {
      if (press && event.pointerId === press.id && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) {
        press = null
      }
    }
    function end(event: PointerEvent) {
      if (!press || event.pointerId !== press.id) return
      const { button, x, y } = press
      press = null
      if (event.type !== "pointerup" || !button.isConnected ||
          Math.hypot(event.clientX - x, event.clientY - y) > 8 || !contains(button, event)) return
      button.focus({ preventScroll: true })
      button.click()
    }
    function followScroll() {
      const registeredY = wipeScrollY.current
      // The outgoing browser snapshot stays at its original drawing position.
      // Finish the wipe when the reader moves away from that position.
      if (registeredY !== null && Math.abs(window.scrollY - registeredY) > 1) native.current?.skipTransition()
    }
    window.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerup", end)
    window.addEventListener("pointercancel", end)
    window.addEventListener("scroll", followScroll, { passive: true })
    return () => {
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
      window.removeEventListener("scroll", followScroll)
    }
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    const previous = root.dataset.reality
    const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const previousTheme = theme?.content
    root.dataset.reality = reality
    if (theme && sheet.current) theme.content = getComputedStyle(sheet.current).getPropertyValue("--background").trim()
    return () => {
      if (previous === undefined) delete root.dataset.reality
      else root.dataset.reality = previous
      if (theme && previousTheme !== undefined) theme.content = previousTheme
    }
  }, [reality])

  const cycleReality = useCallback<RealitySwitchHandler>(event => {
    switchButton.current = event.currentTarget
    pending.current += 1
    if (busy.current) return
    function advance() {
      const root = sheet.current
      if (!root || !pending.current || busy.current) return
      const registration = ++footerRegistration.current
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      pending.current -= 1
      busy.current = true
      const ink = getComputedStyle(root).getPropertyValue("--reality-ink").trim()
      function apply() {
        const current = sheet.current
        if (!current) return
        const x = window.scrollX
        const y = window.scrollY
        const atBottom = Math.abs(document.documentElement.scrollHeight - y - document.documentElement.clientHeight) < 2
        const anchor = y > 0 ? readingAnchor(current, atBottom) : null
        const documentTop = anchor ? anchor.getBoundingClientRect().top + y : undefined
        current.style.removeProperty("--reality-extent")
        flushSync(() => setReality(value => NEXT[value]))
        let address = y
        if (anchor?.isConnected && documentTop !== undefined) {
          registerReadingLine(current, anchor, documentTop)
          const remaining = anchor.getBoundingClientRect().top + window.scrollY - documentTop
          if (Math.abs(remaining) > 2) address = Math.max(0, y + remaining)
        } else {
          for (const panel of current.querySelectorAll<HTMLElement>("[style*='--edition-spacing']")) {
            panel.style.removeProperty("--edition-spacing")
          }
        }
        current.style.setProperty("--reality-extent", (address + document.documentElement.clientHeight) + "px")
        window.scrollTo({ left: x, top: address, behavior: "instant" })
        if (native.current) wipeScrollY.current = window.scrollY
        // Without the native wipe, WebKit can lay out the incoming face after
        // this measurement. Keep the end of the sheet visible once it settles.
        if (atBottom && reduced && anchor && documentTop !== undefined) {
          const registeredY = window.scrollY
          void document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
            if (registration !== footerRegistration.current || Math.abs(window.scrollY - registeredY) > 2) return
            current.style.removeProperty("--reality-extent")
            registerReadingLine(current, anchor, documentTop)
            const page = document.documentElement
            const bottom = page.scrollHeight - page.clientHeight
            if (Math.abs(window.scrollY - bottom) > 1) window.scrollTo({ left: x, top: bottom, behavior: "instant" })
          })))
        }
      }
      function finish() {
        native.current = null
        wipeScrollY.current = null
        delete document.documentElement.dataset.realityTransition
        if (!sheet.current) return
        setWipe(null)
        busy.current = false
        if (pending.current) timer.current = window.setTimeout(advance, 0)
      }

      if (reduced) {
        apply()
        finish()
        return
      }
      // Capture the viewport at its current scroll position. The browser composites
      // the old and new surfaces, including the tower and any live canvas drawing.
      // A scrolled WebKit phone can reuse the wrong pixels for a captured drawing.
      const needsLiveWipe = window.scrollY > 0 && navigator.vendor === "Apple Computer, Inc." &&
        window.matchMedia("(max-width: 767px) and (pointer: coarse)").matches
      const keepToolbarLive = needsLiveWipe && switchButton.current?.closest(".reality-bar")
      const dialog = needsLiveWipe
        ? switchButton.current?.closest<HTMLDialogElement>(".project-sheet[open], .sheet-directory[open]") ?? undefined
        : undefined
      if (typeof document.startViewTransition === "function" && !keepToolbarLive && !dialog) {
        document.documentElement.dataset.realityTransition = "native"
        flushSync(() => setWipe({ ink }))
        const transition = document.startViewTransition(apply)
        native.current = transition
        transition.ready.catch(() => {})
        transition.finished.then(finish, finish)
      } else {
        // Change the sheet while the existing ink shutter covers its drawings.
        document.documentElement.dataset.realityTransition = dialog ? "drawing-shutter" : keepToolbarLive ? "toolbar-shutter" : "shutter"
        flushSync(() => setWipe({ ink, dialog }))
        timer.current = window.setTimeout(() => {
          apply()
          timer.current = window.setTimeout(finish, WIPE_MS / 2)
        }, WIPE_MS / 2)
      }
    }
    advance()
  }, [])

  useEffect(() => () => {
    footerRegistration.current += 1
    pending.current = 0
    window.clearTimeout(timer.current)
    native.current?.skipTransition()
    delete document.documentElement.dataset.realityTransition
  }, [])

  const context = useMemo(() => ({ reality, cycleReality }), [reality, cycleReality])
  const inkWipe = wipe && <InkWipe ink={wipe.ink} />
  return (
    <RealityContext.Provider value={context}>
      <div id="reality-sheet" ref={sheet} tabIndex={-1} className="reality-sheet" data-reality={reality}
        data-switching={wipe !== null} style={{ "--wipe-ms": `${WIPE_MS}ms` } as CSSProperties}>
        <DraftingSurface reality={reality} />
        <RealityBar switching={wipe !== null} onOpenIndex={onOpenIndex} />
        {children}
        {wipe?.dialog ? createPortal(inkWipe, wipe.dialog) : inkWipe}
      </div>
    </RealityContext.Provider>
  )
}
