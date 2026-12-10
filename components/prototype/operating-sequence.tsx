"use client"

import { useEffect, useRef, useState } from "react"
import { approachContent } from "@/lib/site-content"
import { DraftingPanel } from "./drafting-board"
import { revealFocusedEvidence } from "./proof-address"
import { RealityDivider } from "./reality-assets"
import { useReality } from "./reality-provider"

const records = [
  {
    label: "Constraint",
    plan: ["Read the ceiling first.", "The kitchen footprint has two users. Overhead trades need access before the flooring crew can occupy the same area."],
    field: ["Mark the shared work area.", "Trace the hood and ductwork over the proposed floor finish. Both crews need this patch of kitchen."],
    systems: ["Two scopes share one resource.", "Kitchen access belongs to overhead work until the inspection chain clears it for flooring."],
    link: "Inspect the access constraint",
  },
  {
    label: "Owner",
    plan: ["Name the receiving trade.", "The flooring crew receives the work area. The handoff needs a named owner and a release condition."],
    field: ["Make the next shift visible.", "The handoff note identifies the receiving flooring crew and what remains open above them."],
    systems: ["Pass ownership with the state.", "An open item stays with its current owner. The receiving trade needs the condition and next action."],
    link: "Inspect the receiving trade",
  },
  {
    label: "Sequence",
    plan: ["Hang the work in order.", "Eight dependent steps carry the hood installation through ductwork, testing, suppression and final inspection."],
    field: ["Find the inspection hold.", "The light test and first wrap inspection sit between ductwork and the second wrap. Keep the sequence visible to both shifts."],
    systems: ["Release one dependency at a time.", "A downstream stage needs its prerequisite. Trace the chain from hood install through hood final."],
    link: "Trace the eight steps",
  },
  {
    label: "Release",
    plan: ["Draw the floor release.", "Set the handoff at the end of the overhead sequence. That makes the flooring crew’s access window explicit."],
    field: ["Write the release condition.", "The incoming shift needs the current overhead step, the receiving trade and what authorizes the floor to open."],
    systems: ["Make access conditional.", "Overhead complete → floor eligible. An open inspection holds the next trade at the gate."],
    link: "Inspect the floor release",
  },
  {
    label: "Revision",
    plan: ["Separate the work weeks.", "Concrete polishing and air balancing require separate windows. A single overlapping bar would hide the conflict."],
    field: ["Keep dust out of the test.", "Polishing creates dust that interferes with air balancing. Mark the conflict and assign the work to different weeks."],
    systems: ["Reject the overlapping window.", "Air balance and concrete polishing cannot share a week. The schedule must satisfy that exclusion alongside the overhead sequence."],
    link: "Inspect the dust exclusion",
  },
]
const fieldLabels = ["Walk the site", "Find the owner", "Line up trades", "Hand off the floor", "Mark the conflict"]
const systemLabels = ["Map dependencies", "Assign an owner", "Order the steps", "Test the release", "Revise the rule"]

function RecordDrawing({ step, reality }: { step: number; reality: "plan" | "field" | "systems" }) {
  const field = reality === "field"
  const systems = reality === "systems"
  const week = step === 4
  const stage = Math.min(step, 3)
  const row = 27 + stage * 7
  return <svg className="method-sketch" viewBox="0 0 320 76" aria-hidden="true" fill="none" stroke="currentColor">
    <path className="sketch-guide" d="M6 12h308M6 63h308m-304-56v63m300-63v63" strokeDasharray="2 4"/>
    {week ? <>
      <path className="sketch-guide" d="M155 9v56" strokeDasharray="4 4"/>
      <path className="sketch-ink" d="M28 28h105v9H28zM173 44h113v9H173z"/>
      <text x="28" y="22">AIR BALANCE</text><text x="173" y="38">POLISH</text>
      {field && <path className="sketch-redline" d="m133 30 18 10-16 7m22-39-3 54"/>}
    </> : systems ? <>
      <path d="M16 42h287"/>
      {[0,1,2,3,4,5,6,7].map(i=><g key={i}><rect className={i < stage * 2 + 2 ? "sketch-node on" : "sketch-node"} x={15+i*36} y="35" width="14" height="14"/><text x={22+i*36} y="27" textAnchor="middle">{i+1}</text></g>)}
      <path className="sketch-ink" d="m292 37 10 5-10 5"/>
    </> : <>
      <path className="sketch-guide" d="M10 16h300m-8 0v45m-24 0v-3m-13 3v-3m-13 3v-3M14 61h292"/>
      <path d="M42 48h48l-6-10H49zM55 38V22h10v10h104V20h111m-110 8h110m-115 5v3M54 23h13m31 9v-14m2 14v-14m34 14v-14m2 14v-14" strokeWidth="1.6"/>
      <path className="sketch-ink" d={step===3 ? "M14 60h291" : step===2 ? "M91 36h81V24h71" : step===1 ? "M190 55h96m-7-5 7 5-7 5" : "M38 50h56"}/>
      {field && <path className="sketch-redline" d={`M22 ${row}q-4-8 3-12 4-7 11-4 5-6 13-3 9-5 15 0 8-2 12 5l9 8-6 8q-7 6-14 3-6 5-15 1-8 4-14-1-10 0-14-5z`}/>}
    </>}
  </svg>
}

export const methodProofOpener = "#approach .proof-link"

export function OperatingSequence({ onInspect, evidenceStep }: { onInspect: (step: number) => void; evidenceStep: number }) {
  const { reality } = useReality()
  const runway = useRef<HTMLDivElement>(null)
  const deck = useRef<HTMLDivElement>(null)
  const inspectAction = useRef<HTMLButtonElement>(null)
  const [step, setStep] = useState(0)
  const manual = useRef(false)

  function selectStep(index: number) {
    manual.current = true
    setStep(index)
  }

  function chooseStep(index: number, pointerActivated: boolean) {
    selectStep(index)
    if (index !== 3 || !pointerActivated) return
    requestAnimationFrame(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      inspectAction.current?.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" })
    })
  }

  useEffect(() => {
    const root = runway.current
    const cards = deck.current
    if(!root || !cards) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    function sync() {
      frame = 0
      if (evidenceStep >= 0 && window.history.state?.sheetReturn?.opener === methodProofOpener) {
        selectStep(evidenceStep)
        return
      }
      if(reduced.matches || !root || !cards) return
      const rect = root.getBoundingClientRect()
      if (rect.top > window.innerHeight || rect.bottom < 0) {
        if (!document.querySelector("dialog[open]")) manual.current = false
        return
      }
      // On a phone the record sits below the step list. Keep an explicit choice
      // while the reader scrolls to its evidence or returns from the proof sheet.
      if (manual.current) return
      const pinned = window.matchMedia("(min-width: 860px) and (min-height: 620px)").matches
      const progress = pinned
        ? (88 - rect.top) / Math.max(1,rect.height-cards.offsetHeight)
        : (64 - rect.top) / Math.max(1, rect.height - 120)
      const next = Math.max(0,Math.min(4,Math.floor(progress*5)))
      setStep(next)
    }
    function queue(){ if(!frame) frame=requestAnimationFrame(sync) }
    queue()
    window.addEventListener("scroll",queue,{passive:true})
    window.addEventListener("resize",queue)
    reduced.addEventListener("change",queue)
    return ()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll",queue)
      window.removeEventListener("resize",queue)
      reduced.removeEventListener("change",queue)
    }
  },[evidenceStep])
  const record = records[step]
  const code = String(step + 1).padStart(2, "0")
  const recordMark = ({ plan: "P", field: "F", systems: "S" })[reality] + " / " + code
  const [title, description] = record[reality]
  const stepLabels = reality === "field" ? fieldLabels : reality === "systems" ? systemLabels
    : approachContent.steps.map(item => item.name.toLowerCase())
  return <section id="approach" data-section="APPROACH" className="sheet-section operating-section">
    <RealityDivider number={2}/>
    <h2 className="chapter-title">How I run the work.</h2>
    <div ref={runway} className="operating-runway">
      <div ref={deck} className="operating-desk">
        <ol className="operating-steps" aria-label="Operating method">
          {approachContent.steps.map((item,i)=><li key={item.num} data-state={i===step?"current":i<step?"filed":"next"}>
            <button aria-pressed={i===step} aria-controls="method-record" onClick={event=>chooseStep(i, event.detail > 0)}><span>{item.num}</span><strong>{stepLabels[i]}</strong><i aria-hidden="true">{i<step?"✓":"↗"}</i></button>
          </li>)}
        </ol>
        <div className="method-file">
          <DraftingPanel id="method-notes" label={"WTH-01 / "+record.label}>
            <div className="method-record" id="method-record" data-method-step={step + 1} data-method-reality={reality}>
              <p className="sheet-mono">{reality === "systems" ? "Kitchen dependency" : reality === "field" ? "Field markup" : "Kitchen remodel"} <span>{recordMark}</span></p>
              <RecordDrawing key={reality + step} step={step} reality={reality} />
              <h3>{title}</h3><p>{description}</p>
              <button ref={inspectAction} className="proof-link" aria-haspopup="dialog"
                onFocus={event => {
                  const action = event.currentTarget
                  if (step === 3 && deck.current?.contains(event.relatedTarget)) {
                    revealFocusedEvidence(action, action.closest(".method-record")?.querySelector("h3"))
                  }
                }}
                onClick={event => { event.currentTarget.focus({ preventScroll: true }); onInspect(step) }}>
                {record.link} <span aria-hidden="true">↗</span>
              </button>
              <div className="record-register" role="group" aria-label="Select method record">
                {stepLabels.map((label, index) => <button type="button" key={label}
                  aria-label={`Step ${index + 1}: ${label}`} aria-pressed={index === step} aria-controls="method-record"
                  onClick={event => chooseStep(index, event.detail > 0)}><i data-ink={index <= step} /></button>)}
              </div>
            </div>
          </DraftingPanel>
        </div>
      </div>
    </div>
  </section>
}
