"use client"

import { useId, useState } from "react"
import { DraftingPanel } from "./drafting-board"
import { RealityProofPlate } from "./reality-assets"

export function ProofWorkbench({ id, sheet, onInspect }: {id: string; sheet: "F1" | "F3"; onInspect: () => void}) {
  const [visible, setVisible] = useState(true)
  const patternId = useId()
  return (
    <DraftingPanel id={sheet + "-workbench"} className="proof-workbench" label={sheet + " / WORKBENCH"}
      control={<button type="button" className="window-control" aria-label={visible ? "Dismiss workbench window" : "Restore workbench window"}
        onClick={() => setVisible(!visible)}>{visible ? "[×]" : "[+]"}</button>}>
      {visible ? <>
        <RealityProofPlate id={id} />
        <button className="proof-link" onClick={event => { event.currentTarget.focus({ preventScroll: true }); onInspect() }}>Inspect {id} <span aria-hidden="true">↗</span></button>
      </> : <div className="bench-fallback">
        <svg viewBox="0 0 300 140" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
          <defs><pattern id={patternId} width="15" height="15" patternUnits="userSpaceOnUse"><path d="M0 3V0h3" fill="none" stroke="currentColor" strokeWidth=".6"/></pattern></defs>
          <rect width="300" height="140" fill={`url(#${patternId})`} opacity=".45"/>
          <g fill="none" stroke="currentColor" strokeWidth=".9">
            {[0,1,2].map(i => <g key={i} transform={`translate(0,${i * -14})`}><path d="M81 91l68 -31 70 31 -70 33z"/><path d="M81 91v6l68 33 70 -33v-6M149 124v6"/></g>)}
            <path className="bench-sweep" d="M50 30v96" strokeDasharray="2 3"/>
          </g>
        </svg>
        <button className="proof-link" onClick={() => setVisible(true)}>Restore drawing <span aria-hidden="true">↗</span></button>
      </div>}
    </DraftingPanel>
  )
}
