"use client"

import {
  createContext,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { flushSync, preload } from "react-dom"
import "./reality-engine.css"

export type Reality = "plan" | "field" | "systems"

const NEXT: Record<Reality, Reality> = { plan: "field", field: "systems", systems: "plan" }
const LABEL: Record<Reality, string> = { plan: "PLAN", field: "FIELD", systems: "SYSTEM" }
const WIPE_MS = 330

const RealityContext = createContext<{ reality: Reality; cycleReality: () => void } | null>(null)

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

  return (
    <div className="reality-clock" role="timer" aria-label="Local and Eastern site time">
      <span className="reality-clock__local">LOCAL <b>{times.local}</b></span>
      <span className="reality-clock__site">SITE / ET <b>{times.site}</b></span>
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
      <a className="reality-wordmark" href="#reality-sheet" aria-label="Bartlett Builds, top of sheet">
        <svg viewBox="0 0 27 27" className="reality-wordmark__symbol" aria-hidden="true" fill="currentColor">
          <path d="M1 6 13.5 0 26 6l-12.5 6.1zM1 10l12.5 6L26 10v4.3l-12.5 6L1 14.3zM1 18l12.5 6L26 18v3l-12.5 6L1 21z" />
        </svg>
        <span className="reality-wordmark__name">Bartlett <span>Builds</span></span>
      </a>
      <button type="button" className="reality-switch" onClick={cycleReality}
        aria-label={`Change reality. Current ${LABEL[reality]}. Next ${LABEL[NEXT[reality]]}.`}>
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
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(${45 + i * 320} 86)`} className="reality-column-bubble">
              <circle r="10" /><text y="3" textAnchor="middle">{String.fromCharCode(65 + i)}</text>
            </g>
          ))}
          <g className="reality-revision-cloud" transform="translate(62 460) rotate(-7)">
            <path d="M0 0q-6-16 9-18 3-16 18-11 11-14 24-3 13-12 25 0 13-8 21 5 19-2 19 14 18 6 10 20 11 13-3 23 1 16-16 16-6 14-20 6-14 11-25 0-14 7-23-5-13 5-20-8-18-1-17-18Q-14 10 0 0Z" />
          </g>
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

type NativeTransition = { ready: Promise<void>; finished: Promise<void>; skipTransition: () => void }

export function RealityProvider({ children, onOpenIndex }: { children: ReactNode; onOpenIndex?: () => void }) {
  // Load both display faces with the initial sheet. The first change of reality
  // then uses the same glyph metrics as subsequent switches.
  preload("/fonts/reality/instrument-serif-latin-400-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  preload("/fonts/reality/space-grotesk-latin-600-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  const [reality, setReality] = useState<Reality>("plan")
  const [outgoingInk, setOutgoingInk] = useState<string | null>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const pending = useRef(0)
  const timer = useRef(0)
  const native = useRef<NativeTransition | null>(null)

  const cycleReality = useCallback(() => {
    pending.current += 1
    if (busy.current) return
    function advance() {
      const root = sheet.current
      if (!root || !pending.current || busy.current) return
      pending.current -= 1
      busy.current = true
      const ink = getComputedStyle(root).getPropertyValue("--reality-ink").trim()
      function apply() {
        const current = sheet.current
        if (!current) return
        const x = window.scrollX
        const y = window.scrollY
        // Reserve the visible address before changing type, geometry or content.
        // The footer absorbs any space left by a shorter edition of the sheet.
        current.style.setProperty("--reality-extent", `${y + document.documentElement.clientHeight}px`)
        flushSync(() => setReality(value => NEXT[value]))
        window.scrollTo({ left: x, top: y, behavior: "instant" })
      }
      function finish() {
        native.current = null
        delete document.documentElement.dataset.realityTransition
        if (!sheet.current) return
        setOutgoingInk(null)
        busy.current = false
        if (pending.current) timer.current = window.setTimeout(advance, 0)
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        apply()
        finish()
        return
      }
      // Capture the viewport at its current scroll position. The browser composites
      // the old and new surfaces, including the tower and any live canvas drawing.
      if (typeof document.startViewTransition === "function") {
        document.documentElement.dataset.realityTransition = "native"
        flushSync(() => setOutgoingInk(ink))
        const transition = document.startViewTransition(apply)
        native.current = transition
        transition.ready.catch(() => {})
        transition.finished.then(finish, finish)
      } else {
        // Older engines change the sheet while the ink shutter covers the viewport.
        document.documentElement.dataset.realityTransition = "shutter"
        flushSync(() => setOutgoingInk(ink))
        timer.current = window.setTimeout(() => {
          apply()
          timer.current = window.setTimeout(finish, WIPE_MS / 2)
        }, WIPE_MS / 2)
      }
    }
    advance()
  }, [])

  useEffect(() => () => {
    pending.current = 0
    window.clearTimeout(timer.current)
    native.current?.skipTransition()
    delete document.documentElement.dataset.realityTransition
  }, [])

  const context = useMemo(() => ({ reality, cycleReality }), [reality, cycleReality])
  return (
    <RealityContext.Provider value={context}>
      <div id="reality-sheet" ref={sheet} className="reality-sheet" data-reality={reality}
        data-switching={outgoingInk !== null} style={{ "--wipe-ms": `${WIPE_MS}ms` } as CSSProperties}>
        <DraftingSurface reality={reality} />
        <RealityBar switching={outgoingInk !== null} onOpenIndex={onOpenIndex} />
        {children}
        {outgoingInk !== null && <InkWipe ink={outgoingInk} />}
      </div>
    </RealityContext.Provider>
  )
}
