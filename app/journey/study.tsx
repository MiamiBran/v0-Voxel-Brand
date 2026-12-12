import { ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react"
import { fieldSequence } from "@/components/evidence-plates"
import { selectedWorkContent } from "@/lib/site-content"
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
    <article className="jr-record">
      <div className="jr-note">
        <p className="jr-tag">Win the Handoff <span>Draft v1</span></p>
        <h2 id="jr-title">Overhead first.<br /><em>Then flooring.</em></h2>
        <p>Flooring closed the kitchen to other trades. Anyone still working overhead would lose access.</p>
        <p>I made the final hood check the signal for the floor crew to move in.</p>
        <div className="jr-test" role="group" aria-label="Try the release decision">
          <span className="jr-demo">Handoff demo</span>
          <p aria-live="polite">
            {released ? "Hood check complete. The floor crew can take over."
              : "Final hood check pending. Flooring has to wait."}
          </p>
          <button className="jr-action" onClick={toggle}>
            {released ? <>Replay the hold <RotateCcw aria-hidden="true" /></>
              : <>Complete hood check <ArrowRight aria-hidden="true" /></>}
          </button>
        </div>
      </div>
      <figure className="jr-proof" data-released={released}>
        <figcaption><span>F1 ／ Kitchen access</span><span>Reconstruction</span></figcaption>
        <div className="jr-plate-slot"><Kitchen released={released} /></div>
        <ol aria-label="Eight steps before flooring can begin">
          {fieldSequence.map((step, i) => (
            <li key={step} data-pending={!released && i === fieldSequence.length - 1}>
              <span>0{i + 1}</span>{step.toLowerCase()}
            </li>
          ))}
        </ol>
      </figure>
    </article>
  )
}

// A short companion note keeps the second plate usable during the Field review.
export function TruematePreview() {
  const project = selectedWorkContent.projects[1]
  return (
    <article className="jr-technical">
      <TruemateMark variant="c" />
      <p className="jr-tag">Local build ／ Active development</p>
      <h2 id="jr-title">{project.title}</h2>
      <p>{project.plan.headline}</p>
      <a href="/variations#c">Explore the Systems study <ArrowUpRight aria-hidden="true" /></a>
    </article>
  )
}
