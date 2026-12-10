"use client"

import { useEffect, useId, useRef, useState } from "react"
import { DraftingPanel } from "./drafting-board"
import { RealityProofPlate } from "./reality-assets"

export function ProofWorkbench({ id, sheet, onInspect }: {id: string; sheet: "F1" | "F3"; onInspect?: () => void}) {
  const [visible, setVisible] = useState(true)
  const patternId = useId()
  const content = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const node = content.current
    if (!node) return
    let visibleOnSheet = false
    const update = () => node.style.setProperty("--workbench-play", visibleOnSheet && !document.hidden ? "running" : "paused")
    const observer = new IntersectionObserver(([entry]) => {
      visibleOnSheet = entry.isIntersecting
      update()
    })
    observer.observe(node)
    document.addEventListener("visibilitychange", update)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", update)
    }
  }, [])
  return (
    <DraftingPanel id={sheet + "-workbench"} className="proof-workbench"
      label={sheet === "F1" ? (id === "WTH-01" ? "Win the Handoff / Drawing preview" : "Truemate / Drawing preview") : "F3 / WORKBENCH"}
      control={<button type="button" ref={toggle} className="window-control" aria-expanded={visible} aria-controls={patternId+"-sheet"} aria-label={visible ? "Dismiss workbench window" : "Restore workbench window"}
        onClick={() => setVisible(!visible)}>{visible ? "[×]" : "[+]"}</button>}>
      <div ref={content} id={patternId+"-sheet"}>
      {visible ? <>
        <RealityProofPlate id={id} preview={sheet === "F1"} />
        {onInspect && <button className="proof-link" onClick={event => { event.currentTarget.focus({ preventScroll: true }); onInspect() }}>Inspect {id} <span aria-hidden="true">↗</span></button>}
      </> : <div className="bench-fallback">
        <svg viewBox="0 0 300 140" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
          <defs><pattern id={patternId} width="15" height="15" patternUnits="userSpaceOnUse"><path d="M0 3V0h3" fill="none" stroke="currentColor" strokeWidth=".6"/></pattern></defs>
          <rect width="300" height="140" fill={`url(#${patternId})`} opacity=".45"/>
          <g fill="none" stroke="currentColor" strokeWidth=".9">
            {id === "WTH-01" ? <>
              <path d="M27 47h245m-245 4h245M49 53v32h62V71h107" strokeWidth="3"/>
              <path d="M47 86h67l8 10H38zm99-15V51m42 20V51M27 111h245" />
              <path className="bench-sweep" d="M40 44v69" strokeDasharray="2 3" />
            </> : id === "LAB-01" ? <>
              <path d="M24 92h251m-243 4h235M73 95l13-59h4l10 59m91 0 13-59h4l10 59M38 91l49-50 78 50 41-50 53 50" />
              <path className="bench-sweep" d="M37 42v65" strokeDasharray="2 3" />
            </> : [0,1,2].map(i => <g key={i} transform={`translate(0,${i * -14})`}><path d="M81 91l68 -31 70 31 -70 33z"/><path d="M81 91v6l68 33 70 -33v-6M149 124v6"/></g>)}
            {id !== "WTH-01" && id !== "LAB-01" && <path className="bench-sweep" d="M50 30v96" strokeDasharray="2 3"/>}
          </g>
        </svg>
        <button className="proof-link" onClick={() => { setVisible(true); toggle.current?.focus({ preventScroll: true }) }}>Restore drawing <span aria-hidden="true">↗</span></button>
      </div>}
      </div>
    </DraftingPanel>
  )
}
