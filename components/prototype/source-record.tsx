"use client"

import { useState } from "react"
import { evidenceSteps } from "./proof-address"

const fieldRecords = [
  ["Constraint", "Keep the ceiling accessible.", "The hood, ductwork and inspections all require access above the kitchen floor."],
  ["Ownership", "Name the receiving trade.", "The overhead trades complete the sequence. The flooring crew receives the area when that condition is met."],
  ["Sequence", "Trace the eight steps.", "Hood installation → ductwork → light test and first wrap inspection → second wrap → fire suppression → air balance → combined smoke → hood final."],
  ["Handoff", "Release the floor after overhead.", "C-01 · The incoming crew needs a clear release condition for its no-access window. Finish the kitchen overhead chain before floor work begins."],
  ["Revision", "Separate balancing and polishing.", "C-02 · Concrete polishing raises dust that conflicts with air balancing. The reconstructed sequence puts them in separate weeks."],
]

export function FieldRecord({ step }: { step: number }) {
  return <section className="field-source" aria-label="Reconstructed kitchen handoff record">
    <h3 className="sheet-mono source-label">Field record · public reconstruction</h3>
    {fieldRecords.map(([label, title, body], i) => <div key={label} className="field-source__entry" data-selected={step === i}>
      <span className="sheet-mono">{String(i + 1).padStart(2,"0")} / {label}</span>
      <div><h4 id={"record-" + evidenceSteps[i]} tabIndex={-1}>{title}</h4><p>{body}</p>
        {step === i && (i === 3 || i === 4) && <figure className="release-detail" data-condition={i === 3 ? "handoff" : "dust"}>
          <figcaption>{i === 3 ? "Floor release at hood final" : "Separate work weeks · order illustrative"}</figcaption>
          <div className="release-detail__row"><span>{i === 3 ? "Overhead work" : "Air balancing"}</span><i aria-hidden="true" /></div>
          <div className="release-detail__row"><span>{i === 3 ? "Floor access" : "Concrete polishing"}</span><i aria-hidden="true" /></div>
        </figure>}
      </div>
    </div>)}
  </section>
}

export function ExpenseRecord() {
  const [approved, setApproved] = useState(false)
  return <section className="expense-record">
    <p className="sheet-mono source-label">SharedExpense.t.sol · test fixture</p>
    <h3>Who can release an expense?</h3>
    <p>Three house members share a ledger. Alex submits a sink repair for 150 TRUE. His approval alone leaves it pending.</p>
    <div className="expense-ticket" aria-live="polite">
      <div><span className="sheet-mono">Maintenance / 150 TRUE</span><strong>Replace sink trap</strong></div>
      <div className="expense-votes"><span>Alex ✓</span><span>{approved ? "Sam ✓" : "Sam —"}</span><span>Admin —</span></div>
      <b className="expense-status" data-approved={approved}>{approved ? "2 of 3 · Settled" : "1 of 3 · Pending approval"}</b>
    </div>
    <button className="inline-action" type="button" onClick={() => setApproved(!approved)}>{approved ? "Reset test fixture" : "Apply Sam’s approval"} <span aria-hidden="true">{approved ? "↺" : "→"}</span></button>
    <details className="receipt-source"><summary>Read the test evidence</summary>
      <code>testLargeExpenseWaitsForMajorityApprovalThenSettles()</code>
      <p>The local suite passed all 47 tests across five suites on December 10, 2026. The checked deployment record contained no transaction receipts.</p>
      <a href="/proofs/truemate-2026-12-10.txt" target="_blank" rel="noreferrer">Open dated test receipt ↗</a>
    </details>
  </section>
}

export function LabRecord({ id }: { id: string }) {
  const [minutes, setMinutes] = useState(35)
  if (id === "LAB-01") return <section className="lab-artifact">
    <p className="sheet-mono source-label">Miami Bridge Story / simulated commute</p>
    <h3>A slider changes the input. The assumption stays fixed.</h3>
    <label htmlFor="commute-length">Starting commute · {minutes} minutes</label>
    <input id="commute-length" type="range" min="15" max="75" step="1" value={minutes} onChange={e => setMinutes(Number(e.target.value))}/>
    <div className="commute-drawing" aria-hidden="true"><i style={{width: minutes / 75 * 100 + "%"}}/><i style={{width: (minutes - 12) / 75 * 100 + "%"}}/></div>
    <output htmlFor="commute-length">{minutes} min → {minutes - 12} min</output>
    <p>The prototype’s personal-impact route subtracts twelve minutes from every entered commute. This reconstruction exposes that fixed assumption.</p>
  </section>
  if (id === "LAB-02") return <section className="lab-artifact">
    <p className="sheet-mono source-label">MindChain / Python ledger</p><h3>What belongs in a block?</h3>
    <pre><code>{"transactions\nprevious_hash\ntimestamp\nnonce"}</code></pre>
    <p>The Python prototype hashes a sorted JSON record of those four fields with SHA-256. Truemate revisits the same household problem with explicit approval and settlement rules.</p>
  </section>
  return null
}
