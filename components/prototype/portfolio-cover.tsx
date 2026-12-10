"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { KitchenSection, revealKitchenDrawing } from "./kitchen-section"
import { followSheetLink } from "./proof-address"
import { TowerIndex } from "./tower-index"
import "./kitchen-detail.css"

const destinations = ["work","approach","about","contact"] as const
const compactLandscape = "(min-width: 560px) and (max-width: 900px) and (max-height: 480px) and (orientation: landscape)"
const docket = [
  "Win the Handoff · commercial kitchen",
  "Five steps from scope to handoff",
  "Field practice & software experiments",
  "Role inquiries & contact",
]
export function PortfolioCover({onNavigate, onInspect}: {
  onNavigate: (id: typeof destinations[number]) => void
  onInspect: (step: number) => void
}) {
  const [preview, setPreview] = useState<number|null>(null)
  const [constraint, setConstraint] = useState<number | null>(null)
  const section = constraint !== null
  const stage = useRef<HTMLDivElement>(null)
  const introduction = useRef<HTMLParagraphElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (window.history.state?.sheetReturn?.opener !== ".kitchen-section .inline-action") return
    // A reloaded proof hydrates as a dialog. Restore its drawing underneath
    // after the dialog has taken focus.
    const frame = requestAnimationFrame(() => {
      setConstraint(window.location.hash.endsWith("/revision") ? 1 : 0)
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  useEffect(() => {
    if (!section) return
    const masthead = document.querySelector(".reality-bar")
    const landscape = window.matchMedia(compactLandscape)
    let width = window.innerWidth
    let wasCompact = landscape.matches
    let frame = 0
    let reading: "drawing" | "sequence" | null = null

    const rememberReading = () => {
      if (width !== window.innerWidth) return
      const sheet = stage.current?.querySelector(".kitchen-section")
      const edge = masthead?.getBoundingClientRect().bottom ?? 0
      const inView = (node: Element | null | undefined) => {
        const bounds = node?.getBoundingClientRect()
        return !!bounds && bounds.bottom > edge + 24 && bounds.top < window.innerHeight - 24
      }
      if (!inView(sheet)) reading = null
      else if (inView(sheet?.querySelector(".hood-sequence[open]")) && !inView(sheet?.querySelector(".kitchen-art"))) reading = "sequence"
      else reading = "drawing"
    }
    const preserveHeading = () => {
      if (width === window.innerWidth) return
      const anchor = reading
      width = window.innerWidth
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        // WebKit updates the media query after the resize event.
        const restoreReading = wasCompact || landscape.matches
        wasCompact = landscape.matches
        if (!document.querySelector("dialog[open]")) {
          const sheet = stage.current?.querySelector(".kitchen-section")
          const target = anchor === "sequence" ? sheet?.querySelector(".hood-sequence[open]") : sheet
          if (restoreReading && anchor && target) {
            const edge = masthead?.getBoundingClientRect().bottom ?? 0
            const offset = target.getBoundingClientRect().top - edge - 5
            window.scrollBy({ top: offset, behavior: "instant" })
          } else revealKitchenDrawing(sheet)
        }
        rememberReading()
      })
    }
    rememberReading()
    window.addEventListener("scroll", rememberReading, { passive: true })
    window.addEventListener("resize", preserveHeading)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", rememberReading)
      window.removeEventListener("resize", preserveHeading)
    }
  }, [section])
  const openKitchen = useCallback((trigger: HTMLElement | null) => {
    opener.current = trigger
    setPreview(null)
    setConstraint(0)
    requestAnimationFrame(() => {
      const drawing = stage.current
      if (!drawing) return
      const toolbarBottom = document.querySelector(".reality-bar")?.getBoundingClientRect().bottom ?? 0
      const behavior = window.matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth"
      if (window.matchMedia(compactLandscape).matches) {
        drawing.scrollIntoView({ block: "start", behavior })
        return
      }
      if (!window.matchMedia("(max-width:767px)").matches) {
        if (drawing.getBoundingClientRect().top < toolbarBottom) {
          drawing.scrollIntoView({ block: "start", behavior })
        }
        return
      }
      const copy = introduction.current?.getBoundingClientRect()
      const margin = parseFloat(getComputedStyle(drawing).scrollMarginBottom)
      const travel = drawing.getBoundingClientRect().bottom + margin - window.innerHeight
      const cutLine = toolbarBottom + travel
      const clipsIntroduction = travel > 0 && copy && copy.top < cutLine && copy.bottom > cutLine
      drawing.scrollIntoView({
        block: clipsIntroduction ? "start" : "nearest",
        behavior,
      })
    })
  }, [])
  const select = useCallback((index:number) => {
    if(index===0) openKitchen(stage.current?.querySelector<HTMLButtonElement>(".tower-keys button") ?? null)
    else onNavigate(destinations[index])
  }, [openKitchen,onNavigate])
  const closeKitchen = () => {
    setConstraint(null)
    requestAnimationFrame(()=> (opener.current?.isConnected ? opener.current : stage.current?.querySelector<HTMLButtonElement>(".tower-keys button"))?.focus({preventScroll:true}))
  }
  return <section id="top" data-section="HERO" className="sheet-section portfolio-cover" data-cutaway={section}>
    <div className="cover-signature">
      <p className="signature-kicker sheet-mono"><span aria-hidden="true">✛</span> Commercial field operations &amp; systems</p>
      <h1>Brandon <br/><span className="signature-surname">Bartlett<span>.</span></span></h1>
      <p className="signature-statement">I make the handoff work.</p>
      <p className="signature-note" ref={introduction}>I coordinate commercial remodels and build software for shared work. On this kitchen job I defined when the flooring crew could take over.</p>
      <button className="section-opener" onClick={event => openKitchen(event.currentTarget)} aria-expanded={section} aria-controls="cover-drawing"><i aria-hidden="true">A</i><span>Open the kitchen section</span><b aria-hidden="true">↗</b></button>
    </div>
    <div id="cover-drawing" ref={stage} className="cover-stage">
      <div hidden={section}><TowerIndex onPreview={setPreview} onSelect={select}/></div>
      {constraint !== null && <KitchenSection constraint={constraint} onSelect={setConstraint} onInspect={onInspect} onReturn={closeKitchen}/>}
    </div>
    <div className="cover-colophon sheet-mono">
      <span>{!section && preview !== null && <><i aria-hidden="true" className="register-cross"/>{docket[preview]}</>}</span>
      <a href="#work" onClick={followSheetLink}>Selected work <i aria-hidden="true">↓</i></a>
    </div>
  </section>
}
