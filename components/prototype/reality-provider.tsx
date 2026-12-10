"use client"

import {
  createContext,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { preload } from "react-dom"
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

function RealityBar({ switching }: { switching: boolean }) {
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
      <SiteClock />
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
    <svg className="reality-wipe" viewBox="0 0 1000 1000" preserveAspectRatio="none"
      aria-hidden="true" focusable="false" style={{ color: ink }}>
      <defs>
        <filter id="reality-ink-displace" x="-12%" y="-6%" width="124%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.001 0.085" numOctaves="1" seed="7" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" xChannelSelector="R" yChannelSelector="G" scale="85" />
        </filter>
        <pattern id="reality-scanlines" width="6" height="8" patternUnits="userSpaceOnUse">
          <path d="M0 .7h6" stroke="currentColor" strokeWidth="1.4" />
        </pattern>
      </defs>
      <g className="reality-wipe__pass">
        <g filter="url(#reality-ink-displace)" fill="currentColor">
          <path d="M-60 -40H80L185 1040H15Z" opacity=".38" />
          <path d="M90 -40h10l120 1080h-24z" opacity=".7" />
          <path d="M-250 180H90v16h-340zM-90 468h330v6H-90zM-170 722h280v24h-280z"/>
        </g>
        <path d="M-330 -20H132l130 1050h-452z" fill="url(#reality-scanlines)" opacity=".63"/>
      </g>
    </svg>
  )
}

export function RealityProvider({ children }: { children: ReactNode }) {
  // Load both display faces with the initial sheet. The first change of reality
  // then uses the same glyph metrics as subsequent switches.
  preload("/fonts/reality/instrument-serif-latin-400-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  preload("/fonts/reality/space-grotesk-latin-600-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  const [reality, setReality] = useState<Reality>("plan")
  const [outgoingInk, setOutgoingInk] = useState<string | null>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const scroll = useRef<{ x: number; y: number } | null>(null)
  const timer = useRef(0)

  const cycleReality = useCallback(() => {
    if (timer.current || !sheet.current) return
    scroll.current = { x: window.scrollX, y: window.scrollY }
    const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (motion) {
      setOutgoingInk(getComputedStyle(sheet.current).getPropertyValue("--reality-ink").trim())
      timer.current = window.setTimeout(() => {
        timer.current = 0
        setOutgoingInk(null)
      }, WIPE_MS)
    }
    setReality((current) => NEXT[current])
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useLayoutEffect(() => {
    const anchor = scroll.current
    if (!anchor || !sheet.current) return
    scroll.current = null
    // A different typeface can shorten a sheet. Keep its closing drawing at the
    // foot of the viewport and preserve the original address on the Y axis.
    const root = sheet.current
    root.style.removeProperty("--reality-footer-space")
    const needed = anchor.y + window.innerHeight - document.documentElement.scrollHeight
    if (needed > 0) root.style.setProperty("--reality-footer-space", `${Math.ceil(needed)}px`)
    window.scrollTo({ left: anchor.x, top: anchor.y, behavior: "instant" })
  }, [reality])

  const context = useMemo(() => ({ reality, cycleReality }), [reality, cycleReality])
  return (
    <RealityContext.Provider value={context}>
      <div id="reality-sheet" ref={sheet} className="reality-sheet" data-reality={reality}
        data-switching={outgoingInk !== null} style={{ "--wipe-ms": `${WIPE_MS}ms` } as CSSProperties}>
        <DraftingSurface reality={reality} />
        <RealityBar switching={outgoingInk !== null} />
        {children}
        {outgoingInk !== null && <InkWipe ink={outgoingInk} />}
      </div>
    </RealityContext.Provider>
  )
}
