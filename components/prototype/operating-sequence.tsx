"use client"

import { useEffect, useRef, useState } from "react"
import { approachContent } from "@/lib/site-content"
import { DraftingPanel } from "./drafting-board"
import { RealityDivider } from "./reality-assets"
import { useReality } from "./reality-provider"

const records = [
  { label:"Constraint", title:"Read the ceiling first.", value:"Hood, ductwork and inspections share access above the finished floor.", mark:"A–A" },
  { label:"Owner", title:"Name the receiving trade.", value:"The flooring crew inherits the work area after the overhead trades finish.", mark:"F / 01" },
  { label:"Sequence", title:"Hang the work in order.", value:"Hood install → ductwork → light test and first wrap inspection → second wrap.", mark:"01–04" },
  { label:"Release", title:"Make floor access explicit.", value:"The handoff records the current step, the receiving owner and the condition that releases the floor.", mark:"R / 01" },
  { label:"Revision", title:"Keep dust out of the test.", value:"Give concrete polishing and air balancing separate weeks.", mark:"REV A" },
]
const fieldLabels = ["Walk the site", "Find the owner", "Line up trades", "Hand off the floor", "Mark the conflict"]
const systemLabels = ["Map dependencies", "Assign an owner", "Order the steps", "Test the release", "Revise the rule"]
export function OperatingSequence({onInspect}: {onInspect: () => void}) {
  const { reality } = useReality()
  const runway = useRef<HTMLDivElement>(null)
  const deck = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const previousScroll = useRef(-1)
  useEffect(() => {
    const root = runway.current
    const cards = deck.current
    if(!root || !cards) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    function sync() {
      frame = 0
      if(reduced.matches || !root || !cards) return
      const rect = root.getBoundingClientRect()
      if(rect.top>window.innerHeight || rect.bottom<0) return
      const pinned = window.matchMedia("(min-width: 860px) and (min-height: 620px)").matches
      const progress = pinned
        ? (88 - rect.top) / Math.max(1,rect.height-cards.offsetHeight)
        : (window.innerHeight*.7-rect.top) / (rect.height*.8)
      const next = Math.max(0,Math.min(4,Math.floor(progress*5)))
      if(previousScroll.current !== next){ previousScroll.current = next; setStep(next) }
    }
    function queue(){ if(!frame) frame=requestAnimationFrame(sync) }
    queue()
    window.addEventListener("scroll",queue,{passive:true})
    window.addEventListener("resize",queue)
    reduced.addEventListener("change",queue)
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",queue);window.removeEventListener("resize",queue);reduced.removeEventListener("change",queue)}
  },[])
  const record = records[step]
  return <section id="approach" data-section="APPROACH" className="sheet-section operating-section">
    <RealityDivider number={2}/>
    <h2 className="chapter-title">How I run the work.</h2>
    <div ref={runway} className="operating-runway">
      <div ref={deck} className="operating-desk">
        <ol className="operating-steps" aria-label="Operating method">
          {approachContent.steps.map((item,i)=><li key={item.num} data-state={i===step?"current":i<step?"filed":"next"}>
            <button aria-pressed={i===step} onClick={()=>setStep(i)}><span>{item.num}</span><strong>{reality==="field"?fieldLabels[i]:reality==="systems"?systemLabels[i]:item.name.toLowerCase()}</strong><i aria-hidden="true">{i<step?"✓":"↗"}</i></button>
          </li>)}
        </ol>
        <div className="method-file">
          <DraftingPanel id="method-notes" label={"WTH-01 / "+record.label}>
            <div className="method-record" key={step}>
              <p className="sheet-mono">Kitchen remodel <span aria-hidden="true">{record.mark}</span></p>
              <h3>{record.title}</h3><p>{record.value}</p>
              <div className="record-register" aria-hidden="true">{records.map((r,i)=><i key={r.label} data-ink={i<=step}/>)}</div>
            </div>
            <button className="proof-link" onClick={onInspect}>Inspect field record <span aria-hidden="true">↗</span></button>
          </DraftingPanel>
        </div>
      </div>
    </div>
  </section>
}
