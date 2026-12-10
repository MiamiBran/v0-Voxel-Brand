"use client"

import { useEffect, useRef, useState, type MouseEvent } from "react"
import { approachContent, labContent, portfolioActions, selectedWorkContent } from "@/lib/site-content"
import { DraftingBoard, DraftingPanel, useDraftingBoard } from "./drafting-board"
import { DitheredVoxelFooter } from "./dithered-voxel-footer"
import { ProjectSheet } from "./project-sheet"
import { SheetPosition } from "./sheet-position"
import { ProofWorkbench } from "./proof-workbench"
import { RealityDivider, RealityHeroDrawing, RealityProofPlate } from "./reality-assets"
import { RealityProvider, useReality } from "./reality-provider"
import "../../app/prototype/prototype.css"

type Target = "work" | "approach" | "lab" | "about" | "contact"
const goTo = (target: Target) => {
  document.getElementById(target)?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  })
}
const sections = [
  ["work", "Selected work"], ["approach", "Operating method"], ["lab", "Lab & practice"], ["contact", "Contact"],
] as const
const projects = selectedWorkContent.projects
const projectNotes: Record<string, { summary: string; systems: string; records: string[][] }> = {
  "WTH-01": {
    summary: "A kitchen remodel, eight dependent steps, and one floor release. I put the sequence and its two release conditions on one sheet.",
    systems: "Two release conditions govern the handoff.",
    records: [
      ["Dependency", "Finish overhead work before releasing the floor to the flooring crew."],
      ["Exclusion", "Schedule air balance and concrete polishing in separate weeks. Polishing dust interferes with balancing."],
      ["Handoff record", "Record the current step, the receiving owner and the next release condition for the incoming shift."],
    ],
  },
  "TRUE-02": {
    summary: "A local shared-housing build. I encoded house membership, expense approvals and weekly settlement in six contracts and a mobile interface.",
    systems: "One house constitution governs four working modules.",
    records: [
      ["Foundation", "HouseConstitution defines membership. TrueMate supplies the house token."],
      ["Modules", "TrueMateLedger, SharedExpense, ChoreBounty and WeeklySettlement reference the shared foundation."],
      ["Verification", "The July 2026 audit recorded 47 passing Foundry tests in five suites. The deployment record contained no transaction receipts."],
    ],
  },
}
const labNotes: Record<string, string> = {
  "LAB-01": "An interactive bridge dashboard built with a frontend and server. Hard-coded and simulated values drive the interface.",
  "LAB-02": "A Python ledger experiment about shared accountability. Its roommate use case became the starting point for Truemate.",
  "LAB-03": "A contract and interface study of bridge processing. The integrations are mocked and the transactions are simulated.",
}
const systemSteps = [
  "Capture each dependency and its release condition.",
  "Attach each decision to an owner.",
  "Connect the steps that share a resource or access window.",
  "Record the state the next operator inherits.",
  "Use recurring exceptions to revise the sequence.",
]
const rememberOpener = (event: MouseEvent<HTMLButtonElement>) => event.currentTarget.focus({ preventScroll: true })

function Cover({ openIndex }: { openIndex: () => void }) {
  return (
    <section data-section="HERO" id="top" className="sheet-section reality-hero">
      <div className="cover-register sheet-mono">
        <span><i className="register-cross" aria-hidden="true" /> Brandon Bartlett</span>
        <button onClick={e => { rememberOpener(e); openIndex() }}>Drawing index <b aria-hidden="true">≡</b></button>
      </div>
      <div className="cover-grid">
        <div className="cover-copy">
          <p className="cover-role sheet-mono">Field operations &amp; systems</p>
          <h1>I build the <br /><em>handoff.</em></h1>
          <p className="cover-description">I sequence trades on commercial remodels and build software for shared work. Each handoff gives the next person an owner, a constraint and a clear next move.</p>
          <button className="sheet-action" onClick={() => goTo("work")}>See selected work <span aria-hidden="true">↓</span></button>
        </div>
        <div className="cover-drawing"><RealityHeroDrawing onNavigate={goTo} /></div>
      </div>
    </section>
  )
}

function Method({ inspect }: {inspect: (id: string) => void}) {
  const { reality } = useReality()
  const [step, setStep] = useState(0)
  const [manual, setManual] = useState(false)
  const listRef = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (manual || !listRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const rows = Array.from(listRef.current.children)
    const observer = new IntersectionObserver(entries => {
      const hit = entries.find(entry => entry.isIntersecting)
      if (hit) setStep(rows.indexOf(hit.target))
    }, { rootMargin: "-30% 0px -55% 0px" })
    rows.forEach(row => observer.observe(row))
    return () => observer.disconnect()
  }, [manual])
  const current = approachContent.steps[step]
  return (
    <section id="approach" data-section="APPROACH" className="sheet-section">
      <RealityDivider number={2} />
      <h2 className="chapter-title">Operating method</h2>
      <div className="method-grid reality-panel-stack">
        <ol ref={listRef} className="method-list">
          {approachContent.steps.map((item, index) => <li key={item.num}>
            <button aria-pressed={step === index} onClick={() => {setManual(true); setStep(index)}}>
              <span className="sheet-mono">{item.num}</span>{item.name.toLowerCase()}<i aria-hidden="true">↗</i>
            </button>
          </li>)}
        </ol>
        <DraftingPanel id="method-notes" label={"Method note / " + current.num}>
          <div className="method-note">
            <p className="sheet-mono">{reality === "systems" ? "System" : reality} / Step {current.num}</p>
            <h3>{reality === "systems" ? systemSteps[step] : current[reality]}</h3>
            <button className="inline-action" onClick={e => {rememberOpener(e); inspect("WTH-01")}}>See the field sequence ↗</button>
          </div>
        </DraftingPanel>
      </div>
    </section>
  )
}

function RealityPortfolio() {
  const { reality } = useReality()
  const { movedCount, reset } = useDraftingBoard()
  const [inspected, setInspected] = useState<string | null>(null)
  const [workId, setWorkId] = useState(projects[0].id)
  const [labId, setLabId] = useState(labContent.items[0].id)
  const [indexOpen, setIndexOpen] = useState(false)
  const [comparing, setComparing] = useState(false)
  const project = projects.find(item => item.id === inspected)
  const lab = labContent.items.find(item => item.id === inspected)
  const notes = project ? projectNotes[project.id] : null
  const spec = project && notes ? reality === "systems" ? {headline: notes.systems, items: notes.records} : project[reality] : null
  const indexTarget = useRef<Target | null>(null)
  const inspect = (id: string) => {
    setComparing(false)
    if (projects.some(p => p.id === id)) setWorkId(id)
    else setLabId(id)
    setInspected(id)
  }
  useEffect(() => {
    if (!indexOpen && indexTarget.current) {
      goTo(indexTarget.current)
      indexTarget.current = null
    }
  }, [indexOpen])
  return (<>
    <SheetPosition />
    <main className="sheet-page">
      <Cover openIndex={() => setIndexOpen(true)} />
      <section id="work" data-section="WORK" className="sheet-section">
        <RealityDivider number={1} />
        <h2 className="chapter-title">Selected work</h2>
        <div className="work-grid reality-panel-stack">
          <div className="project-stack">
            {projects.map((item, index) => <DraftingPanel key={item.id} id={item.id} label={item.id + " / " + (index === 0 ? "Field method" : "Local build")}>
              <button className="case-button" onClick={e => { rememberOpener(e); inspect(item.id) }}
                onMouseEnter={() => setWorkId(item.id)} onFocus={() => setWorkId(item.id)} aria-haspopup="dialog">
                <h3>{item.title}</h3><p>{projectNotes[item.id].summary}</p>
                <span className="inline-action">Open case <i aria-hidden="true">↗</i></span>
              </button>
            </DraftingPanel>)}
          </div>
          <ProofWorkbench sheet="F1" id={workId} onInspect={() => inspect(workId)} />
        </div>
      </section>
      <Method inspect={inspect} />
      <section id="lab" data-section="LAB" className="sheet-section">
        <RealityDivider number={3} />
        <h2 className="chapter-title">Lab &amp; practice</h2>
        <div className="lab-grid reality-panel-stack">
          <div>
            <p className="section-deck" id="about">I lead commercial remodel coordination, from overhead inspections to night-shift handoffs. These studies explore how the same decisions can work in software.</p>
            <DraftingPanel id="study-index" label="F3 / Study index">
              <ul className="study-index">{labContent.items.map(item => <li key={item.id}>
                <button onMouseEnter={() => setLabId(item.id)} onFocus={() => setLabId(item.id)}
                  onClick={e => {rememberOpener(e); inspect(item.id)}} aria-haspopup="dialog">
                  <span><small className="sheet-mono">{item.classification}</small>{item.title}</span>
                  <i aria-hidden="true">↗</i>
                </button>
              </li>)}</ul>
            </DraftingPanel>
          </div>
          <ProofWorkbench sheet="F3" id={labId} onInspect={() => inspect(labId)} />
        </div>
      </section>
      <section id="contact" data-section="CONTACT" className="sheet-section contact-section">
        <RealityDivider number={4} />
        <div className="contact-copy">
          <h2 className="chapter-title">Get in touch.</h2>
          <DraftingPanel id="contact-note" label="F4 / Role inquiries" className="contact-note">
            <p>Field operations, facilities coordination and systems implementation.</p>
          </DraftingPanel>
          <a className="sheet-action" href={portfolioActions.linkedin.href} target="_blank" rel="noreferrer">Contact Brandon <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </main>
    <DitheredVoxelFooter movedCount={movedCount} onResetGrid={reset} onNavigate={goTo} onHoverTag={() => {}} />
    <ProjectSheet open={Boolean(inspected)} title={project?.title ?? lab?.title ?? "Proof plate"}
      eyebrow={(project?.id ?? lab?.id ?? "") + " / " + (project?.classification ?? lab?.classification ?? "")} onClose={() => setInspected(null)}>
      {inspected && <>
        <RealityProofPlate id={inspected} />
        {project && <div className="plate-compare">
          <button className="inline-action" type="button" aria-expanded={comparing}
            onClick={() => setComparing(!comparing)}>{comparing ? "Close comparison" : "Compare both cases"} <span aria-hidden="true">{comparing ? "−" : "+"}</span></button>
          {comparing && <RealityProofPlate id={projects.find(item => item.id !== inspected)!.id} />}
        </div>}
        {spec && <div className="spec-notes"><h3>{spec.headline}</h3>
          <dl>{spec.items.map(([key, value]) => <div key={key}><dt className="sheet-mono">{key}</dt><dd>{value}</dd></div>)}</dl>
          {project?.id === "WTH-01" && <p className="spec-source">Reconstructed from private field notes. Identifiers and project outcomes are withheld.</p>}
          {project?.id === "TRUE-02" && <p className="spec-source">Local working build. The July 2026 repository audit recorded 47 passing Foundry tests.</p>}
        </div>}
        {lab && <p className="lab-note">{labNotes[lab.id]}</p>}
      </>}
    </ProjectSheet>
    <ProjectSheet open={indexOpen} onClose={() => setIndexOpen(false)} title="Drawing index" eyebrow="Bartlett Builds">
      <nav className="drawing-index" aria-label="Drawing index">{sections.map(([id, label], i) =>
        <button key={id} onClick={() => {indexTarget.current = id; setIndexOpen(false)}}><span className="sheet-mono">F{i+1}</span>{label}<i aria-hidden="true">↘</i></button>)}</nav>
    </ProjectSheet>
  </>)
}

export function BeaucoupVoxelPrototype() {
  return <RealityProvider><DraftingBoard><RealityPortfolio /></DraftingBoard></RealityProvider>
}
