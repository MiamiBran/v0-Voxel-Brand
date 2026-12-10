"use client"

import { useEffect, useRef, useState, type MouseEvent } from "react"
import { labContent, portfolioActions, selectedWorkContent } from "@/lib/site-content"
import { DraftingBoard, DraftingPanel, useDraftingBoard } from "./drafting-board"
import { DitheredVoxelFooter } from "./dithered-voxel-footer"
import { ProjectSheet } from "./project-sheet"
import { SheetPosition } from "./sheet-position"
import { ProofWorkbench } from "./proof-workbench"
import { RealityDivider, RealityProofPlate } from "./reality-assets"
import { RealityProvider, useReality } from "./reality-provider"
import { DrawingIndex } from "./drawing-index"
import { OperatingSequence } from "./operating-sequence"
import { PortfolioCover } from "./portfolio-cover"
import "../../app/prototype/prototype.css"
import "./portfolio-motion.css"

type Target = "work" | "approach" | "lab" | "about" | "contact"
const goTo = (target: Target) => {
  const section = document.getElementById(target)
  if (!section) return
  section.tabIndex = -1
  section.focus({ preventScroll: true })
  section.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  })
}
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
const rememberOpener = (event: MouseEvent<HTMLButtonElement>) => event.currentTarget.focus({ preventScroll: true })

function RealityPortfolio() {
  const { reality } = useReality()
  const { movedCount, reset } = useDraftingBoard()
  const [inspected, setInspected] = useState<string | null>(null)
  const [workId, setWorkId] = useState(projects[0].id)
  const [labId, setLabId] = useState(labContent.items[0].id)
  const [expanded, setExpanded] = useState<string | null>(null)
  const page = useRef<HTMLElement>(null)
  useEffect(() => {
    const chapters = page.current?.querySelectorAll<HTMLElement>(".sheet-section:not(#top)")
    if (!chapters) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute("data-entered", "true")
        observer.unobserve(entry.target)
      }
    }, { rootMargin: "0px 0px -4% 0px" })
    chapters.forEach(chapter => observer.observe(chapter))
    return () => observer.disconnect()
  }, [])
  const [comparing, setComparing] = useState(false)
  const project = projects.find(item => item.id === inspected)
  const lab = labContent.items.find(item => item.id === inspected)
  const notes = project ? projectNotes[project.id] : null
  const spec = project && notes ? reality === "systems" ? {headline: notes.systems, items: notes.records} : project[reality] : null
  const inspect = (id: string) => {
    setComparing(false)
    if (projects.some(p => p.id === id)) setWorkId(id)
    else setLabId(id)
    setInspected(id)
  }
  return (<>
    <SheetPosition />
    <main ref={page} className="sheet-page">
      <PortfolioCover onNavigate={goTo} onInspect={()=>inspect("WTH-01")} />
      <section id="work" data-section="WORK" className="sheet-section">
        <RealityDivider number={1} />
        <h2 className="chapter-title">Selected work</h2>
        <div className="work-grid reality-panel-stack">
          <div className="project-stack">
            {projects.map((item, index) => <DraftingPanel key={item.id} id={item.id} label={item.id + " / " + (index === 0 ? "Field method" : "Local build")}>
              <button className="case-button" aria-expanded={expanded === item.id} aria-controls={"case-detail-"+item.id}
                onClick={e => {
                  rememberOpener(e)
                  if (window.matchMedia("(max-width: 767px)").matches) inspect(item.id)
                  else {setWorkId(item.id); setExpanded(expanded === item.id ? null : item.id)}
                }}
                onMouseEnter={() => {if (!expanded) setWorkId(item.id)}} onFocus={() => {if (!expanded) setWorkId(item.id)}}>
                <h3>{item.title}</h3><p>{projectNotes[item.id].summary}</p>
                <span className="inline-action">{expanded === item.id ? "Fold case" : "Open case"} <i aria-hidden="true">{expanded === item.id ? "−" : "↗"}</i></span>
              </button>
              <div className="case-fold" id={"case-detail-"+item.id} aria-hidden={expanded!==item.id} inert={expanded!==item.id} data-open={expanded===item.id}>
                <div><div className="case-receipt">
                  {projectNotes[item.id].records.slice(0,2).map(([key,value])=><p key={key}><b className="sheet-mono">{key}</b>{value}</p>)}
                  <button className="inline-action" aria-haspopup="dialog" onClick={e=>{rememberOpener(e);inspect(item.id)}}>Inspect full record ↗</button>
                </div></div>
              </div>
            </DraftingPanel>)}
          </div>
          <ProofWorkbench sheet="F1" id={workId} onInspect={() => inspect(workId)} />
        </div>
      </section>
      <OperatingSequence onInspect={()=>inspect("WTH-01")} />
      <section id="lab" data-section="LAB" className="sheet-section">
        <RealityDivider number={3} />
        <h2 id="about" className="chapter-title">From the field to the lab.</h2>
        <div className="lab-grid reality-panel-stack">
          <div>
            <p className="section-deck">I lead commercial remodel coordination, from overhead inspections to night-shift handoffs. These studies explore how the same decisions can work in software.</p>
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
  </>)
}

export function BeaucoupVoxelPrototype() {
  const [indexOpen, setIndexOpen] = useState(false)
  return <RealityProvider onOpenIndex={()=>setIndexOpen(true)}>
    <DraftingBoard><RealityPortfolio /></DraftingBoard>
    <DrawingIndex open={indexOpen} onClose={()=>setIndexOpen(false)} onNavigate={goTo}/>
  </RealityProvider>
}
