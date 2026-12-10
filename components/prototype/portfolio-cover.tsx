"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { KitchenSection } from "./kitchen-section"
import { TowerIndex } from "./tower-index"
import "./kitchen-detail.css"

const destinations = ["work","approach","about","contact"] as const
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
  const openKitchen = useCallback((trigger: HTMLElement | null) => {
    opener.current = trigger
    setPreview(null)
    setConstraint(0)
    if(window.matchMedia("(max-width:767px)").matches) requestAnimationFrame(()=>stage.current?.scrollIntoView({block:"nearest",behavior:window.matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"}))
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
      <h1>Brandon <br/><em>Bartlett<span>.</span></em></h1>
      <p className="signature-statement">I make the handoff work.</p>
      <p className="signature-note">I coordinate commercial remodels and build software for shared work. On this kitchen job I defined when the flooring crew could take over.</p>
      <button className="section-opener" onClick={event => section ? closeKitchen() : openKitchen(event.currentTarget)} aria-expanded={section} aria-controls="cover-drawing"><i aria-hidden="true">A</i><span>{section ? "Return to the tower" : "Open the kitchen section"}</span><b aria-hidden="true">↗</b></button>
    </div>
    <div id="cover-drawing" ref={stage} className="cover-stage">
      <div hidden={section}><TowerIndex onPreview={setPreview} onSelect={select}/></div>
      {constraint !== null && <KitchenSection constraint={constraint} onSelect={setConstraint} onInspect={onInspect} onReturn={closeKitchen}/>}
    </div>
    <div className="cover-colophon sheet-mono">
      <span><i aria-hidden="true" className="register-cross"/>{section ? "Section A–A" : preview === null ? "Four floors / Drawing index" : "F"+(preview+1)+" / "+docket[preview]}</span>
      <a href="#work">Selected work <i aria-hidden="true">↓</i></a>
    </div>
  </section>
}
