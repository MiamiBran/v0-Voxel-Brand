"use client"

import { useEffect, useId, useRef, type FocusEvent } from "react"
import { useReality } from "./reality-provider"

const stages = ["Hood install", "Ductwork", "Light test / first wrap", "Second wrap", "Fire suppression", "Air balance", "Combined smoke", "Final"]
const captions = {
  plan: ["Finish the overhead work before the flooring crew gets access.", "Reserve separate weeks for air balancing and concrete polishing."],
  field: ["The hood, duct and suppression trades all need the same space above the floor.", "Concrete polishing puts dust into the air the balancing crew needs to test."],
  systems: ["Overhead completion is the release condition for floor access.", "Air balance and concrete polishing are mutually exclusive in the same week."],
}

export function revealKitchenDrawing(section: Element | null | undefined, fitWholeDrawing = false) {
  if (!section) return false
  const topLimit = (document.querySelector(".reality-bar")?.getBoundingClientRect().bottom ?? 0) + 5
  const bottomLimit = window.innerHeight - 8
  const { top, bottom, height } = section.getBoundingClientRect()
  if (fitWholeDrawing ? height > bottomLimit - topLimit : top < 0 || top >= topLimit) return false
  const shift = top < topLimit ? top - topLimit : Math.max(0, bottom - bottomLimit)
  if (shift) window.scrollBy({ top: shift, behavior: "instant" })
  return true
}

function revealEvidenceWithDrawing({ currentTarget, relatedTarget }: FocusEvent<HTMLButtonElement>) {
  const sheet = currentTarget.closest(".kitchen-section")
  if (!sheet?.contains(relatedTarget) || !currentTarget.matches(":focus-visible")) return

  requestAnimationFrame(() => {
    if (document.activeElement !== currentTarget) return
    const drawing = sheet.querySelector(".kitchen-art")
    if (!drawing) return

    const top = (document.querySelector(".reality-bar")?.getBoundingClientRect().bottom ?? 0) + 6
    const bottom = window.innerHeight - 8
    const minScroll = currentTarget.getBoundingClientRect().bottom - bottom
    const maxScroll = drawing.getBoundingClientRect().top - top
    if (minScroll > maxScroll) return

    // Native focus scrolling can center the action above most of the drawing.
    window.scrollBy({ top: Math.min(maxScroll, Math.max(0, minScroll)), behavior: "instant" })
  })
}

function KitchenDrawing({ dust }: { dust: boolean }) {
  const { reality } = useReality()
  const hatch = useId().replace(/:/g, "")
  if (reality === "systems") return <svg className="kitchen-art dependency-art" viewBox="0 0 540 235" role="img"
    aria-label={dust ? "Dependency drawing highlighting the separate polishing week." : "Dependency drawing highlighting the eight overhead stages and floor release."}>
    <g className="kitchen-guide" fill="none"><path d="M24 26H516M24 209H516M36 14V219M504 14V219" /></g>
    <g fill="none" className="kitchen-rule">
      <path d="M72 86H473M474 86v62h-76" className={dust ? "" : "kitchen-trace"} />
      <path d="m406 144-8 4 8 4" />
      <path d="M260 86v45m-9 0h18m-18 8h18m-9 0v35h-78" className={dust ? "kitchen-trace" : ""} />
    </g>
    {[
      {x:72, label:"Hood + duct", range:"01–04"},
      {x:260, label:"Fire, air, smoke", range:"05–07"},
      {x:474, label:"Final", range:"08"},
    ].map(node => <g key={node.range}>
      <text x={node.x} y="50" textAnchor="middle">{node.label}</text>
      <text className="kitchen-range" x={node.x} y="69" textAnchor="middle">{node.range}</text>
      <rect x={node.x-4.5} y="81.5" width="9" height="9" className="kitchen-node"/>
    </g>)}
    <text x="380" y="172" textAnchor="middle">Release floor</text>
    <rect className="kitchen-node" x="174" y="169" width="9" height="9"/>
    <text x="157" y="171" textAnchor="end">Polishing</text>
    <text className="kitchen-range" x="157" y="188" textAnchor="end">SEPARATE WEEK</text>
  </svg>
  return <svg className="kitchen-art" viewBox="0 0 540 235" role="img"
    aria-label={dust ? "Kitchen section tracing polishing dust into the air above the concrete floor." : "Kitchen section tracing the exhaust hood and ductwork above the floor."}>
    <defs><pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-1 1l2-2m-1 8 7-7m-1 8 2-2" stroke="currentColor" strokeWidth=".7" opacity=".6"/></pattern></defs>
    <g className="kitchen-guide"><path d="M24 26H516M24 212H516M50 14V223M482 14V223M17 117H519" strokeDasharray="8 4 2 4"/></g>
    <g fill={'url(#'+hatch+')'} stroke="currentColor"><path d="M51 22h430v9H51zM50 32h8v162h-8zM50 194h432v10H50z"/></g>
    <g className="kitchen-rule" fill="none">
      <path d="M74 32v162m357-162v162M80 157h221v9H80zm8 9v27m203-27v27m-193-7h182"/>
      <path d="M133 37v34m133-34v34M142 72h117l23 24v9H115v-9zm-27 24h167"/>
      <path d="M179 72V46q0-15 15-15h119v16H202q-5 0-5 5v20"/>
      <path d="M90 156v-23h57v23m11 0v-19h70v19m13-1v-18h46v18m-188-17h39m28 3h53m28 0h32"/>
      <path d="M299 38v32H152m22 0v13m53-13v13" strokeDasharray="5 3"/>
      {[154,177,200,223,246].map(x=><path key={x} d={'M'+x+' 77l-9 15'}/>)}
      <path className="kitchen-trace" d={dust ? "M126 188q14-25 33 0t33 0t33 0t33 0t33 0m-40-11q-37-31-30-64" : "M133 69V35h45m23 5h109m-12 2v28h-69v13M115 105h167"} />
      {reality === "field" && <path className="kitchen-redline" d={dust ? "M100 180q-1-11 13-11 6-12 20-6 10-12 22-4 12-12 21-2 13-9 24-1 13-9 26-1 13-10 24-2 16-8 24 0 18-4 21 8 18 1 16 12 11 9 2 17H104q-16-4-4-11z" : "M110 98q-11-10 2-19 1-13 15-11 5-13 19-6 9-10 22-3m77 4q12-11 20 2 17-4 18 11 14 3 8 14 11 13-2 20H120q-14 1-10-12z"}/>}
      <path d={dust ? "M284 187h35l22-20h116" : "M271 90h45l21-21h125"} />
    </g>
    <text x="338" y={dust ? 158 : 61}>{dust ? "Polishing dust" : "Exhaust hood"}</text>
    <g className="cut-line" aria-hidden="true">
      <path d="M33 193h22m425 0h25" />
      {[26,511].map(x => <g key={x}><circle cx={x} cy="193" r="8" /><text x={x} y="196.4" textAnchor="middle">A</text></g>)}
    </g>
    <text x="340" y="217">{dust ? "Concrete floor" : "Floor release"}</text>
  </svg>
}

export function KitchenSection({ constraint, onSelect, onReturn, onInspect }: {
  constraint: number; onSelect: (constraint: number) => void; onReturn: () => void; onInspect: (step: number) => void
}) {
  const { reality } = useReality()
  const back = useRef<HTMLButtonElement>(null)
  useEffect(() => { back.current?.focus({preventScroll:true}) }, [])
  return <article className="kitchen-section" aria-label="Kitchen section" onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();onReturn()}}}>
    <header className="cutaway-head sheet-mono"><span>WTH-01 / Section A–A</span><button ref={back} onClick={onReturn} aria-label="Return to the tower">↶ Tower</button></header>
    <div className="cutaway-body">
      <div className="cutaway-figure">
        <p className="sheet-mono">Reconstructed field notes</p>
        <h2>Kitchen section</h2>
        <KitchenDrawing key={reality + constraint} dust={constraint === 1}/>
      </div>
      <div className="cutaway-tabs" role="group" aria-label="Release constraints">{["Overhead release","Dust conflict"].map((label,i)=><button key={label} onClick={()=>onSelect(i)} aria-pressed={i===constraint}>{label}</button>)}</div>
      <p className="cutaway-caption" aria-live="polite">{captions[reality][constraint]}</p>
      <details className="hood-sequence"><summary>Hood sequence <span>/ 08</span></summary><ol>{stages.map(label=><li key={label}>{label}</li>)}</ol></details>
      <button className="inline-action" aria-haspopup="dialog" onFocus={revealEvidenceWithDrawing} onClick={event => {
        event.currentTarget.focus({preventScroll:true})
        onInspect(constraint === 1 ? 4 : 3)
      }}>{constraint === 1 ? "Read the dust exclusion" : "Read the floor release"} ↗</button>
    </div>
  </article>
}
