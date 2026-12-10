"use client"

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { portfolioActions } from "@/lib/site-content"
import { useReality } from "./reality-provider"
import "./drawing-index.css"

const sheets = [
  { id: "work", floor: "F1", title: "Selected work", caption: "Kitchen overhead", kind: "Field method", color: "#f398bc" },
  { id: "approach", floor: "F2", title: "Approach", caption: "Floor release", kind: "Operating sequence", color: "#80d7e1" },
  { id: "about", floor: "F3", title: "About & lab", caption: "Working notes", kind: "Professional practice", color: "#a2d497" },
  { id: "contact", floor: "F4", title: "Contact", caption: "Field correspondence", kind: "Role inquiries", color: "#e4bd67" },
] as const

type Target = typeof sheets[number]["id"]
type Props = { open: boolean; onClose: () => void; onNavigate: (target: Target) => void }

function ContactMark() {
  return <g fill="none" stroke="currentColor" strokeLinejoin="round">
    <path d="M44 127 143 81 309 149 210 195Z" fill="var(--index-paper)" />
    <path d="m44 120 99-46 166 68-99 46Z" fill="var(--index-paper)" />
    <path d="M44 113 143 67 309 135 210 181Z" fill="var(--index-paper)" />
    <path d="m44 113 107 6 158 16M151 119l-8-52" strokeWidth="1.7"/>
    <path d="m95 145 61-27m54 63-53-62" />
    <path d="m204 123 18-8 23 9-18 8Z" fill="var(--index-pigment)" />
    <path d="m99 157 39 16m-32-10 25 10" opacity=".6"/>
  </g>
}

function DuctSection() {
  return <g stroke="currentColor" fill="none" strokeLinejoin="round">
    <path d="M35 61h282m-282 5h282M42 66v122h261" strokeWidth="1.6"/>
    <path d="M55 183h250m-247 5-6 7m15-7-6 7m16-7-6 7m17-7-6 7m15-7-6 7m16-7-6 7m16-7-6 7"/>
    <path d="M106 142v-39h20v21h47v-21h86" strokeWidth="14"/>
    <path d="M106 142v-39h20v21h47v-21h86" stroke="var(--index-paper)" strokeWidth="11"/>
    <path d="M74 154h66l-10-13H84z" fill="var(--index-pigment)" strokeWidth="1.6"/>
    <path d="M84 141v-75m47 75V66m78 37V66m34 37V66" strokeDasharray="3 3"/>
    {[145,157,191,213,237,258].map((x,i)=><path key={x} d={`M${x} ${i<2?117:96}v14`}/>)}
    <path d="M138 152h62l15 12h60" stroke="var(--index-pigment-ink)"/>
    <text x="214" y="179">HOOD INSTALL</text>
    <path d="M255 99l16-20h32" stroke="var(--index-pigment-ink)"/>
    <text x="248" y="56">A—A</text>
  </g>
}

function ReleasePlan() {
  return <g fill="none" stroke="currentColor" strokeWidth="1">
    <path d="M72 73h208m-208 43h208m-208 44h208M99 63v116m53-116v116m54-116v116m54-116v116" opacity=".24" strokeDasharray="3 3"/>
    <path d="M78 78h111v20H78z" fill="currentColor"/><path d="M192 120h74v19h-74z" fill="var(--index-pigment)"/>
    <path d="M185 99v28h7m-5-4 5 4-5 4"/><path d="M197 146v15h60m-4-4 4 4-4 4"/>
    <text x="78" y="66">OVERHEAD</text><text x="197" y="114">FLOOR</text>
    <text x="78" y="183">RELEASE SEQUENCE</text>
  </g>
}

function LedgerStudy() {
  return <g fill="none" stroke="currentColor">
    <path d="m72 97 89-40 117 51-89 39z" fill="var(--index-paper)"/>
    <path d="m72 105 117 50 89-40m-206 8 117 50 89-40m-206 8 117 50 89-40" />
    <path d="m99 99 59-27 23 10-59 27z" fill="var(--index-pigment)" />
    {[0,1,2].map(i=><path key={i} d={`m${136+i*12} ${111+i*5} 58-27m8 3 12 5`}/>)}
    <path d="m243 150 15 16h48"/><text x="250" y="180">LEDGER</text>
  </g>
}

function IndexPlate({ index }: { index: number }) {
  const sheet = sheets[index]
  return <figure className="index-print" key={sheet.id}>
    <div className="index-print__line"><span>{sheet.floor} / BB</span><span>{sheet.kind}</span></div>
    <svg viewBox="0 0 350 225" aria-hidden="true" className="index-print__drawing">
      <g stroke="currentColor" fill="none" opacity=".55" strokeWidth=".7">
        <path d="M16 28v-8h8m302 0h8v8m0 170v8h-8m-302 0h-8v-8"/>
        <path d="M15 112h12m-6-6v12m301-6h12m-6-6v12"/>
      </g>
      {[<DuctSection key="duct"/>, <ReleasePlan key="release"/>, <LedgerStudy key="ledger"/>, <ContactMark key="contact"/>][index]}
    </svg>
    <figcaption><span>{sheet.caption}</span><span>{sheet.floor}</span></figcaption>
  </figure>
}

export function DrawingIndex({ open, onClose, onNavigate }: Props) {
  return open ? <OpenDrawingIndex onClose={onClose} onNavigate={onNavigate} /> : null
}

function readingFloor() {
  const readingLine = window.innerHeight * .35
  let current = -1
  sheets.forEach((item, i) => {
    const section = document.getElementById(item.id)
    if (section && section.getBoundingClientRect().top <= readingLine) current = i
  })
  return current
}

function OpenDrawingIndex({ onClose, onNavigate }: Omit<Props, "open">) {
  const { reality, cycleReality } = useReality()
  const modeName = { plan: "Plan", field: "Field", systems: "System" }[reality]
  const dialog = useRef<HTMLDialogElement>(null)
  const closeKey = useRef<HTMLButtonElement>(null)
  const timer = useRef(0)
  const [currentFloor] = useState(readingFloor)
  const [index, setIndex] = useState(Math.max(0, currentFloor))
  const [leaving, setLeaving] = useState(false)

  useLayoutEffect(() => {
    const node = dialog.current
    if (!node) return
    const opener = document.activeElement
    node.showModal()
    closeKey.current?.focus({ preventScroll: true })
    return () => {
      window.clearTimeout(timer.current)
      timer.current = 0
      node.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    // The Index is a transient overlay on the current page or proof. A browser
    // traversal changes its underlying destination and dismisses the overlay.
    window.addEventListener("popstate", onClose)
    window.addEventListener("hashchange", onClose)
    return () => {
      window.removeEventListener("popstate", onClose)
      window.removeEventListener("hashchange", onClose)
    }
  }, [onClose])

  function dismiss(target?: Target) {
    if (timer.current) return
    setLeaving(true)
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180
    timer.current = window.setTimeout(() => {
      onClose()
      // Let dialog cleanup restore focus and scrolling before moving the sheet.
      if (target) requestAnimationFrame(() => onNavigate(target))
    }, delay)
  }

  return <dialog ref={dialog} className="sheet-directory" data-leaving={leaving}
    style={{ "--index-pigment": sheets[index].color } as CSSProperties}
    aria-labelledby="sheet-directory-title" onCancel={e => {e.preventDefault(); dismiss()}}>
    <div className="sheet-directory__inside">
      <header className="sheet-directory__header">
        <h2 id="sheet-directory-title">Drawing index</h2>
        <button ref={closeKey} type="button" className="sheet-directory__close" onClick={() => dismiss()} aria-label="Close drawing index">Close <span aria-hidden="true">×</span></button>
      </header>
      <div className="sheet-directory__body">
        <nav className="sheet-directory__nav" aria-label="Portfolio sections">
          {sheets.map((item, i) => <a key={item.id} href={"#" + item.id} className="sheet-directory__row"
            aria-current={i === currentFloor ? "location" : undefined}
            data-active={index === i} style={{"--row": i, "--row-ink":item.color} as CSSProperties}
            onPointerEnter={e => {if (e.pointerType !== "touch") setIndex(i)}} onFocus={() => setIndex(i)}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
              event.preventDefault()
              setIndex(i)
              dismiss(item.id)
            }}>
            <span className="sheet-directory__number">{item.floor}{i === currentFloor && <i className="index-current" aria-hidden="true"/>}</span>
            <span className="sheet-directory__title"><span>{item.title}</span></span>
            <span aria-hidden="true" className="sheet-directory__arrow">↗</span>
          </a>)}
        </nav>
        <div className="sheet-directory__proof"><IndexPlate index={index}/></div>
      </div>
      <footer className="sheet-directory__foot">
        <button className="index-mode" type="button" onClick={cycleReality} aria-label={"Change reality. Current " + modeName}>Change reality <b>{modeName} ↻</b></button>
        <div className="index-links">
          <a href={portfolioActions.linkedin.href} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a href={portfolioActions.substack.href} target="_blank" rel="noreferrer">Substack ↗</a>
        </div>
      </footer>
    </div>
  </dialog>
}
