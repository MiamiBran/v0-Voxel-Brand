import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, RotateCcw } from "lucide-react"
import type { MouseEventHandler } from "react"
import { contactURL } from "../variations/sandbox"
import { ApprovalDrawing } from "./approval-drawing"
import { ConstructionElevation } from "./construction-elevation"
import type { Reality } from "./reality"

// One record per assignment. An edition selects a different detail of that
// assignment. Identifying job records and the private master stay off the site.
const experience = [
  {
    role: "Construction superintendent",
    title: "Commercial builds",
    result: "I supervised a restaurant build-out from underground work through closeout. We passed the health inspection and cleared the punch list before equipment startup.",
    plan: "I lined up trade work with deliveries, inspections and crew availability.",
    field: "The restaurant went into an existing shell. Fryer and griddle startups were already on the calendar.",
    systems: "I reported constraints to project managers and coordinated the next work with trade partners.",
  },
  {
    role: "Day & night superintendent",
    title: "Occupied retail",
    result: "I led field work across 25+ grocery remodels. Five consecutive remodels finished ahead of schedule.",
    plan: "I worked backward from store deadlines to fit in each trade’s work window.",
    field: "I coordinated 7–15 subcontractors by day and up to 25 at night while stores stayed in operation.",
    systems: "I introduced photo reporting and shift sheets, then coached other superintendents to use them.",
  },
  {
    role: "Assistant project manager",
    title: "Repair operations",
    result: "I changed how we scheduled repairs and ordered materials across sites. Repairs finished 15% faster.",
    plan: "I coordinated contractors, inspectors and real estate agents around each repair.",
    field: "I identified equipment we could reuse before placing new orders.",
    systems: "I made equipment reuse part of purchasing and cut equipment costs by 75%.",
  },
  {
    role: "Product management intern",
    title: "Product discovery",
    result: "I interviewed more than 20 stakeholders and built a roadmap for lead generation and customer service.",
    plan: "I turned the interviews into priorities, timelines and benchmarks.",
    field: "I led the intern team and oversaw four campaigns.",
    systems: "I connected feedback to changes in customer service. Client retention rose 15%.",
  },
]
const lens = { plan: "Planning", field: "In practice", systems: "Process" }

// Reserve the tallest reading at the current width. Even on a narrow screen
// changing the lens keeps the next section at its original scroll position.
export function Perspective({ reality, lines }: { reality: Reality; lines: Record<Reality, string> }) {
  return (
    <span className="jr-perspective">
      {(["plan", "field", "systems"] as const).map(mode => (
        <span key={mode} aria-hidden={mode !== reality}>{lines[mode]}</span>
      ))}
    </span>
  )
}

export function Experience({ reality }: { reality: Reality }) {
  return (
    <section className="jr-experience jr-part" id="experience" aria-labelledby="experience-title">
      <p className="jr-tag"><span>02</span> Experience</p>
      <div className="jr-intro">
        <h2 id="experience-title">Between <em>shifts.</em></h2>
        <p>On grocery remodels, the next superintendent needed to see what was open, what equipment was needed and who had the next move. I introduced photo reports and shift sheets and taught field leads to use both.</p>
      </div>
      <div className="jr-roles">
        {experience.map((record, i) => (
          <article key={record.title} className="jr-role">
            <span aria-hidden="true">0{i + 1}</span>
            <div><h3>{record.title}</h3><small>{record.role}</small></div>
            <p>{record.result}</p>
            <p className="jr-lens"><b>{lens[reality]}</b><Perspective reality={reality} lines={record} /></p>
          </article>
        ))}
      </div>
      <div className="jr-crossing">
        <p>Earlier work in the U.S. Air Force, carpentry, site supervision and permitting taught me to check the work against the record.</p>
        <a href="#systems" className="jr-next">Truemate <ArrowDown aria-hidden="true" /></a>
      </div>
    </section>
  )
}

const decision = {
  plan: "Alex paid 150 credits for a repair. At 100 or more, a majority must approve. His vote counts toward the two needed.",
  field: "Alex paid for the sink repair. His vote counts. With three people in the house, one more approval splits the cost.",
  systems: "The ledger waits for a second vote. Then it credits Alex 150 and deducts 50 from each of the three balances.",
}
export function Product({ reality, approved, vote, open }: {
  reality: Reality; approved: boolean; vote: () => void; open: MouseEventHandler<HTMLAnchorElement>
}) {
  return (
    <section id="systems" className="jr-product jr-part" aria-labelledby="product-title" data-approved={approved}>
      <div className="jr-product-content">
        <p className="jr-tag"><span>03</span> Product design ／ Local build</p>
        <h2 id="product-title">Truemate</h2>
        <p>I took the question I ask at shift change into shared housing. <strong>Who can move this forward?</strong></p>
        <p className="jr-owner">I defined the approval rules and designed the workflow. I directed and reviewed the AI-assisted implementation.</p>
      </div>
      <figure aria-label="Shared expense example"><ApprovalDrawing approved={approved} /></figure>
      <div className="jr-try">
        <p aria-live="polite">{approved
          ? "Sam approved. Each roommate pays 50 credits. Alex gets 150 back, so his balance rises by 100. Weekly close is separate."
          : <Perspective reality={reality} lines={decision} />}</p>
        <div className="jr-try-actions">
          <button className="jr-action" onClick={vote}>
            {approved ? <>Replay the vote <RotateCcw aria-hidden="true" /></> : <>Approve as Sam <ArrowRight aria-hidden="true" /></>}
          </button>
          <a href="#truemate" onClick={open} aria-haspopup="dialog">Open ledger <ArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  )
}

export function Closing({ reality }: { reality: Reality }) {
  return (
    <footer id="contact" className="jr-closing jr-part" aria-labelledby="contact-title">
      <p className="jr-tag"><span>04</span> Contact</p>
      <div className="jr-signoff">
        <h2 id="contact-title">Let’s talk<br /> <em>work.</em></h2>
        <div>
          <p>I’m Brandon Bartlett. I lead commercial construction, coordinate operations and build tools that help the next crew take over.</p>
          <a className="jr-action" href={contactURL} target="_blank" rel="noopener noreferrer">
            Message me on LinkedIn <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="jr-horizon">
        <ConstructionElevation systems={reality === "systems"} erection={reality === "field"} />
      </div>
      <div className="jr-colophon">
        <span>© 2026 Brandon Bartlett</span>
        <a className="jr-next" href="#plan">Back to top <ArrowUp aria-hidden="true" /></a>
      </div>
    </footer>
  )
}
