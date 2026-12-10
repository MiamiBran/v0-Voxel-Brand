"use client"

import { useCallback, useRef, useState } from "react"
import { KitchenSection } from "./kitchen-section"
import { TowerIndex } from "./tower-index"

const destinations = ["work","approach","about","contact"] as const
const docket = [
  "Win the Handoff · commercial kitchen",
  "Five steps from scope to handoff",
  "Field practice & software experiments",
  "Role inquiries & contact",
]
export function PortfolioCover({onNavigate, onInspect}: {
  onNavigate: (id: typeof destinations[number]) => void
  onInspect: () => void
}) {
  const [preview, setPreview] = useState<number|null>(null)
  const [section, setSection] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const openKitchen = useCallback(() => {
    opener.current = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null
    setPreview(null)
    setSection(true)
    if(window.matchMedia("(max-width:767px)").matches) requestAnimationFrame(()=>stage.current?.scrollIntoView({block:"nearest",behavior:window.matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"}))
  }, [])
  const select = useCallback((index:number) => {
    if(index===0) openKitchen()
    else onNavigate(destinations[index])
  }, [openKitchen,onNavigate])
  const closeKitchen = () => {
    setSection(false)
    requestAnimationFrame(()=> (opener.current?.isConnected ? opener.current : stage.current?.querySelector<HTMLButtonElement>(".tower-keys button"))?.focus({preventScroll:true}))
  }
  return <section id="top" data-section="HERO" className="sheet-section portfolio-cover" data-cutaway={section}>
    <div className="cover-signature">
      <p className="signature-kicker sheet-mono"><span aria-hidden="true">✛</span> Commercial field operations &amp; systems</p>
      <h1>Brandon <br/><em>Bartlett<span>.</span></em></h1>
      <p className="signature-statement">I make the handoff work.</p>
      <p className="signature-note">I sequence commercial remodels and build software for shared work. On this kitchen job, the next trade depended on one floor release.</p>
      <button className="section-opener" onClick={openKitchen} aria-expanded={section}><i aria-hidden="true">A</i><span>Open the kitchen section</span><b aria-hidden="true">↗</b></button>
    </div>
    <div ref={stage} className="cover-stage">
      <div hidden={section}><TowerIndex onPreview={setPreview} onSelect={select}/></div>
      {section && <KitchenSection onInspect={onInspect} onReturn={closeKitchen}/>}
    </div>
    <div className="cover-colophon sheet-mono">
      <span><i aria-hidden="true" className="register-cross"/>{section ? "Section A–A" : preview === null ? "Four floors / Drawing index" : "F"+(preview+1)+" / "+docket[preview]}</span>
      <a href="#work">Selected work <i aria-hidden="true">↓</i></a>
    </div>
  </section>
}
