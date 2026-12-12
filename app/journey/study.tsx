import { ArrowRight, RotateCcw } from "lucide-react"
import { useState } from "react"
import { fieldSequence } from "@/components/evidence-plates"
import { TruemateMark } from "../variations/drawings"
import { KitchenDrawing } from "./kitchen-drawing"

export function Kitchen({ released }: { released: boolean }) {
  return (
    <span className="jr-cutaway" data-state={released ? "ready" : "hold"}>
      <KitchenDrawing released={released} />
      <svg className="jr-leaders" viewBox="0 0 560 405" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M165 140 104 79H36M335 332l58 50h140" />
        <path d="M161 136h8v8h-8zM331 328h8v8h-8z" fill="currentColor" />
      </svg>
      <span className="jr-hood">Hood</span>
      <span className="jr-status">{released ? "Floor released" : "Floor on hold"}</span>
    </span>
  )
}

export function CaseStudy({ released, toggle }: { released: boolean; toggle: () => void }) {
  return (
    <article className="jr-record" data-released={released}>
      <div className="jr-note">
        <p className="jr-tag">Win the Handoff <span>Draft v1</span></p>
        <h2 id="jr-title">{released ? <>The floor <br /><em>is clear.</em></> : <>Who needs <br /><em>the floor?</em></>}</h2>
        <p>I kept the kitchen open for the hood crew’s ladder. Their final check gave flooring one clear signal to start.</p>
      </div>
      <figure className="jr-proof">
        <figcaption><span>F1 ／ Commercial kitchen</span><span>Reconstruction</span></figcaption>
        <div className="jr-plate-slot">
          <KitchenDrawing released={released} />
          <span className="jr-status">{released ? "Access clear" : "Ladder access"}</span>
        </div>
      </figure>
      <div className="jr-test" role="group" aria-label="Try the release decision">
        <p className="jr-demo">08 ／ Hood final <span>{released ? "Complete" : "Pending"}</span></p>
        <p aria-live="polite">{released ? "Ladder clear. The flooring crew can start." : "Keep the floor open for the hood crew."}</p>
        <button className="jr-action" onClick={toggle}>
          {released ? <>Replay the hold <RotateCcw aria-hidden="true" /></>
            : <>Complete hood check <ArrowRight aria-hidden="true" /></>}
        </button>
      </div>
      <details className="jr-history">
        <summary>01–07 ／ Earlier steps</summary>
        <ol aria-label="Completed steps before the final hood check">
          {fieldSequence.slice(0, -1).map((step, i) => (
            <li key={step}><span>0{i + 1}</span>{step.toLowerCase()}</li>
          ))}
        </ol>
        <p>At step 06, I kept air balancing and concrete polishing in separate weeks. Polishing dust would interfere with the balancing work.</p>
      </details>
    </article>
  )
}

// Mirrors SharedExpenseTest.testLargeExpenseWaitsForMajorityApprovalThenSettles.
// This is a local illustration. Approval does not submit a transaction.
export function TruematePreview({ released }: { released: boolean }) {
  const [approved, setApproved] = useState(false)
  return (
    <article className="jr-technical" data-approved={approved}>
      <div className="jr-identity"><TruemateMark variant="c" /> Local build ／ Interactive example</div>
      <h2 id="jr-title">Truemate</h2>
      <p>{released ? "A hood check released the floor." : "The kitchen waits for a hood check."} In Truemate, I made a shared repair wait for a majority vote.</p>
      <div className="jr-ledger">
        <div className="jr-entry"><strong>Sink trap repair</strong><span>150 TRUE</span></div>
        <p>Alex paid for the repair. Shared expenses of 100 house credits or more need a majority vote.</p>
        <div className="jr-vote" aria-live="polite">
          {approved ? "2 of 3 approved · Cost split" : "1 of 3 approved · Waiting"}
        </div>
        <dl className="jr-balances">
          <dt>House credit balances</dt>
          {["Alex", "Sam", "House admin"].map((name, i) => (
            <dd key={name}>{name}<b>{approved ? (i === 0 ? 200 : 50) : 100}</b></dd>
          ))}
        </dl>
        <p>{approved ? "Alex gets 150 credits back and pays his own 50-credit share. His balance rises by 100." : "Alex’s vote counts. One more approval splits the cost three ways."}</p>
        <button onClick={() => setApproved(!approved)}>
          {approved ? <>Replay the vote <RotateCcw aria-hidden="true" /></> : <>Approve as Sam <ArrowRight aria-hidden="true" /></>}
        </button>
      </div>
      <p className="jr-source">The vote updates house credits. The admin closes the week separately.</p>
    </article>
  )
}
