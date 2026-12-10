"use client"

import { useEffect, useId, useRef, useState } from "react"
import { useReality } from "./reality-provider"

const stages = ["Hood install", "Ductwork", "Light test / first wrap", "Second wrap", "Fire suppression", "Air balance", "Combined smoke", "Final"]
const captions = {
  plan: ["Finish the overhead work before the flooring crew gets access.", "Reserve separate weeks for air balancing and concrete polishing."],
  field: ["The hood, duct and suppression trades all need the same space above the floor.", "Concrete polishing puts dust into the air the balancing crew needs to test."],
  systems: ["Overhead completion is the release condition for floor access.", "Air balance and concrete polishing are mutually exclusive in the same week."],
}

function KitchenDrawing({ dust }: { dust: boolean }) {
  const { reality } = useReality()
  const hatch = useId().replace(/:/g, "")
  if (reality === "systems") return <svg className="kitchen-art dependency-art" viewBox="0 0 540 235" role="img" aria-label="Dependency diagram connecting overhead trades to floor release and showing the timing exclusion between polishing and air balance">
    <g className="kitchen-guide"><path d="M24 26H516M24 209H516M36 14V219M504 14V219" /></g>
    <g className="kitchen-rule" fill="none">
      <path className={dust ? "" : "kitchen-trace"} d="M50 72H480M244 72v69h88" />
      <path className={dust ? "kitchen-trace" : ""} strokeDasharray="4 5" d="M399 72v69m-7 0h14m-14 7h14m-7 0v27" />
      <path d="M323 137l8 4-8 4" />
    </g>
    {[["Hood",50],["Duct",146],["Inspections",244],["Air balance",399],["Final",484]].map(([label,x])=><g key={label}><rect x={Number(x)-5} y="67" width="10" height="10" className="kitchen-node"/><text x={x} y="53" textAnchor="middle">{label}</text></g>)}
    <text x="65" y="147">Overhead complete</text><text x="272" y="165">Floor access</text>
    <rect className="kitchen-node" x="394" y="175" width="10" height="10"/><text x="399" y="201" textAnchor="middle">Polishing</text>
  </svg>
  return <svg className="kitchen-art" viewBox="0 0 540 235" role="img" aria-label="Illustrative kitchen section through the exhaust hood, overhead ductwork, cook line and floor">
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
    <text x="340" y="217">Floor release</text>
  </svg>
}

export function KitchenSection({ onReturn, onInspect }: {onReturn: () => void; onInspect: () => void}) {
  const { reality } = useReality()
  const [constraint, setConstraint] = useState(0)
  const back = useRef<HTMLButtonElement>(null)
  useEffect(() => { back.current?.focus({preventScroll:true}) }, [])
  return <article className="kitchen-section" aria-label="Kitchen section" onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();onReturn()}}}>
    <header className="cutaway-head sheet-mono"><span>WTH-01 / Section A–A</span><button ref={back} onClick={onReturn}>↶ Tower</button></header>
    <div className="cutaway-body">
      <p className="sheet-mono">Reconstructed field notes</p>
      <h2>Kitchen section</h2>
      <KitchenDrawing key={reality + constraint} dust={constraint === 1}/>
      <div className="cutaway-tabs" aria-label="Release constraints">{["Overhead release","Dust conflict"].map((label,i)=><button key={label} onClick={()=>setConstraint(i)} aria-pressed={i===constraint}>{label}</button>)}</div>
      <p className="cutaway-caption" aria-live="polite">{captions[reality][constraint]}</p>
      <details className="hood-sequence"><summary>Hood sequence <span>/ 08</span></summary><ol>{stages.map(label=><li key={label}>{label}</li>)}</ol></details>
      <button className="inline-action" onClick={onInspect}>Read the field case ↗</button>
    </div>
  </article>
}
