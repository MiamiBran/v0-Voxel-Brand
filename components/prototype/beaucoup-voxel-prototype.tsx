"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react"
import { labContent, portfolioActions, selectedWorkContent } from "@/lib/site-content"
import { DraftingBoard, DraftingPanel, useDraftingBoard } from "./drafting-board"
import { DitheredVoxelFooter } from "./dithered-voxel-footer"
import { ProjectSheet } from "./project-sheet"
import { SheetPosition } from "./sheet-position"
import { ProofWorkbench } from "./proof-workbench"
import { RealityDivider, RealityProofPlate } from "./reality-assets"
import { RealityProvider, useReality } from "./reality-provider"
import { DrawingIndex } from "./drawing-index"
import { methodProofOpener, OperatingSequence } from "./operating-sequence"
import { PortfolioCover } from "./portfolio-cover"
import "../../app/prototype/prototype.css"
import { evidenceSteps, focusSheetSection, labStudyOpener, moveToAddress, proofAddress, updateProofView, useProofAddress } from "./proof-address"
import { ExpenseRecord, FieldRecord, LabRecord } from "./source-record"
import "./portfolio-motion.css"
import "./portfolio-records.css"

type Target = "work" | "approach" | "lab" | "about" | "contact"
const goTo = (target: Target) => {
  moveToAddress("#" + target)
  requestAnimationFrame(() => focusSheetSection(target, true))
}
const mobileLayout = "(max-width: 767px)"
function subscribeToLayout(listener: () => void) {
  const media = window.matchMedia(mobileLayout)
  media.addEventListener("change", listener)
  return () => media.removeEventListener("change", listener)
}
const projects = selectedWorkContent.projects
const projectNotes: Record<string, { summary: string; systems: string; records: string[][] }> = {
  "WTH-01": {
    summary: "I mapped the eight overhead steps required before flooring could start. I flagged the conflict between concrete polishing and air balancing.",
    systems: "Kitchen access and trade scheduling",
    records: [
      ["Dependency", "Finish overhead work before releasing the floor to the flooring crew."],
      ["Exclusion", "Schedule air balance and concrete polishing in separate weeks. Polishing dust interferes with balancing."],
      ["Handoff record", "Record the current step, the receiving owner and the next release condition for the incoming shift."],
    ],
  },
  "TRUE-02": {
    summary: "I built a shared-house ledger in six contracts. A large expense waits for majority approval. The local build passed 47 tests in five suites on December 10, 2026. Deployment remains unverified.",
    systems: "One house constitution governs four working modules.",
    records: [
      ["Foundation", "HouseConstitution defines membership. TrueMate supplies the house token."],
      ["Modules", "TrueMateLedger, SharedExpense, ChoreBounty and WeeklySettlement reference the shared foundation."],
      ["Verification", "The December 10, 2026 local run passed all 47 Foundry tests in five suites. The checked deployment record contained no transaction receipts."],
    ],
  },
}
const labNotes: Record<string, string> = {
  "LAB-01": "An interactive bridge dashboard built with a frontend and server. Hard-coded and simulated values drive the interface.",
  "LAB-02": "A Python ledger experiment about shared accountability. Its roommate use case became the starting point for Truemate.",
  "LAB-03": "A contract and interface study of bridge processing. The integrations are mocked and the transactions are simulated.",
}
const rememberOpener = (event: MouseEvent<HTMLButtonElement>) => event.currentTarget.focus({ preventScroll: true })

function RealityPortfolio({ onOpenIndex }: { onOpenIndex: () => void }) {
  const { reality, cycleReality } = useReality()
  const { movedCount, reset } = useDraftingBoard()
  const phoneLayout = useSyncExternalStore(subscribeToLayout, () => window.matchMedia(mobileLayout).matches, () => false)
  const { id: inspected, step: evidenceStep, comparisonOpen } = useProofAddress()
  const project = projects.find(item => item.id === inspected)
  const [workId, setWorkId] = useState(project?.id ?? projects[0].id)
  const [labId, setLabId] = useState(labContent.items[0].id)
  const [expanded, setExpanded] = useState<string | null>(null)
  const page = useRef<HTMLElement>(null)
  const lastPointer = useRef<{ x: number; y: number } | null>(null)
  const rememberPointer = ({ clientX, clientY }: { clientX: number; clientY: number }) => {
    lastPointer.current = { x: clientX, y: clientY }
  }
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
  const lab = labContent.items.find(item => item.id === inspected)
  const notes = project ? projectNotes[project.id] : null
  const spec = project && notes ? reality === "systems" ? {headline: notes.systems, items: notes.records} : project[reality] : null
  // A shared address can hydrate after the original page state has been lost.
  // Reconstruct the background control before opening the proof above it.
  const [previousRecord, setPreviousRecord] = useState(inspected)
  if (inspected !== previousRecord) {
    setPreviousRecord(inspected)
    if (project) setWorkId(project.id)
    const opener = window.history.state?.sheetReturn?.opener
    if (inspected && typeof opener === "string") {
      if (opener.includes(".case-receipt")) setExpanded(inspected)
      if (lab) setLabId(inspected)
    }
  }

  const inspect = (id: string, opener: string, step?: number) => {
    if (projects.some(p => p.id === id)) setWorkId(id)
    else setLabId(id)
    moveToAddress(proofAddress(id, step), opener)
  }

  const closeRecord = () => {
    if (window.history.state?.sheetRecordOpened) {
      window.history.back()
    } else {
      const target = lab ? "lab" : "work"
      moveToAddress("#" + target, undefined, true)
      requestAnimationFrame(() => {
        focusSheetSection(target, false)
        if (!project) return

        const card = page.current?.querySelector(`[data-panel="${project.id}"]`)
        const action = card?.querySelector<HTMLButtonElement>(".case-button")
        if (!card || !action) return

        action.focus({ preventScroll: true })
        if (action.getBoundingClientRect().bottom <= window.innerHeight - 24) return
        const edge = document.querySelector(".reality-bar")?.getBoundingClientRect().bottom ?? 0
        window.scrollBy({ top: card.getBoundingClientRect().top - edge - 12, behavior: "instant" })
      })
    }
  }
  const previewAfter = phoneLayout ? workId : projects[projects.length - 1].id
  const compare = comparisonOpen && Boolean(project)
  const comparisonProject = compare ? projects.find(item => item.id !== inspected) : undefined

  function toggleWorkSummary(id: string, trigger: HTMLButtonElement, keyboard: boolean) {
    setWorkId(id)
    setExpanded(expanded === id ? null : id)
    if (expanded === id) return

    requestAnimationFrame(async () => {
      const fold = document.getElementById("case-detail-" + id)
      const action = fold?.querySelector("button")
      const title = trigger.querySelector("h3")
      const masthead = document.querySelector(".reality-bar")
      if (!fold || !action || !title || !masthead) return

      // A closing summary above this card can move the action into view on its own.
      const previous = expanded && document.getElementById("case-detail-" + expanded)
      if (previous) await Promise.allSettled(previous.getAnimations().map(animation => animation.finished))
      if (fold.dataset.open !== "true" || document.activeElement !== trigger) return

      const needed = action.getBoundingClientRect().bottom + 12 - window.innerHeight
      const clearance = title.getBoundingClientRect().top - masthead.getBoundingClientRect().bottom - 6
      const shift = Math.min(needed, clearance)
      if (shift <= 0) return

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      window.scrollBy({ top: shift, behavior: reduced || keyboard ? "instant" : "smooth" })
    })
  }

  function toggleComparison(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget
    button.focus({ preventScroll: true })
    updateProofView({ comparisonOpen: !compare })
    if (compare) return
    requestAnimationFrame(() => {
      const pane = button.closest<HTMLElement>(".project-sheet__content")
      const drawing = button.parentElement?.querySelector("figure")
      if (!pane || !drawing) return
      const bounds = drawing.getBoundingClientRect()
      const viewport = pane.getBoundingClientRect()
      const opening = Math.min(bounds.height, pane.clientHeight * .45)
      let shift = Math.max(0, bounds.top + opening + 12 - viewport.bottom)
      const intro = pane.querySelector(".compare-intro")?.getBoundingClientRect()
      const diagram = drawing.querySelector("svg")?.getBoundingClientRect()
      if (intro && diagram) {
        const introLimit = intro.top - viewport.top - 6
        const drawingPreview = diagram.top + Math.min(diagram.height, 48)
        if (drawingPreview - introLimit + 12 <= viewport.bottom) {
          shift = Math.min(shift, introLimit)
        }
      }
      if (shift) {
        pane.scrollBy({ top: shift, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
      }
    })
  }

  return (<>
    <SheetPosition />
    <main ref={page} className="sheet-page" onPointerMove={rememberPointer} onWheelCapture={rememberPointer}>
      <PortfolioCover onNavigate={goTo} onInspect={step=>inspect("WTH-01", ".kitchen-section .inline-action", step)} />
      <section id="work" data-section="WORK" className="sheet-section">
        <RealityDivider number={1} />
        <h2 className="chapter-title">Selected work</h2>
        <div className="work-grid reality-panel-stack">
          {projects.flatMap((item, index) => {
            const card = <DraftingPanel key={item.id} id={item.id} className="work-case" label={item.id + " / " + (index === 0 ? "Field method" : "Local build")}>
              <button className="case-button" aria-expanded={phoneLayout ? inspected === item.id : expanded === item.id}
                aria-haspopup={phoneLayout ? "dialog" : undefined}
                aria-controls={phoneLayout ? "project-sheet" : "case-detail-" + item.id}
                onClick={e => {
                  rememberOpener(e)
                  if (phoneLayout) inspect(item.id, `[data-panel="${item.id}"] .case-button`)
                  else toggleWorkSummary(item.id, e.currentTarget, e.detail === 0)
                }}
                onPointerMove={event => {
                  const previous = lastPointer.current
                  if (event.clientX === previous?.x && event.clientY === previous.y) return
                  if (event.pointerType !== "touch" && !phoneLayout && !expanded && workId !== item.id) setWorkId(item.id)
                }}
                onFocus={() => {if (!phoneLayout && !expanded) setWorkId(item.id)}}>
                <h3>{item.title}</h3><p>{projectNotes[item.id].summary}</p>
                <span className="inline-action">{phoneLayout ? "Open case" : expanded === item.id ? "Close summary" : "Read summary"} <i aria-hidden="true">{phoneLayout ? "↗" : expanded === item.id ? "−" : "+"}</i></span>
              </button>
              <div className="case-fold" id={"case-detail-"+item.id} aria-hidden={expanded!==item.id} inert={expanded!==item.id} data-open={expanded===item.id}>
                <div><div className="case-receipt">
                  {projectNotes[item.id].records.slice(0,2).map(([key,value])=><p key={key}><b className="sheet-mono">{key}</b>{value}</p>)}
                  <button className="inline-action" aria-haspopup="dialog" onClick={e=>{rememberOpener(e);inspect(item.id, `[data-panel="${item.id}"] .case-receipt button`)}}>Open case ↗</button>
                </div></div>
              </div>
            </DraftingPanel>
            return item.id === previewAfter ? [card, <ProofWorkbench key="F1-workbench" sheet="F1" id={workId} />] : [card]
          })}
        </div>
      </section>
      <OperatingSequence evidenceStep={evidenceStep} onInspect={step => inspect("WTH-01", methodProofOpener, step)} />
      <section id="lab" data-section="LAB" className="sheet-section">
        <RealityDivider number={3} />
        <div id="about" className="about-intro">
          <p className="sheet-mono source-label">About / Brandon Bartlett</p>
          <h2 className="chapter-title">From the field to the lab.</h2>
          <p className="section-deck">I coordinate commercial remodels. My work is making the status of a job clear enough for another shift to take it over.</p>
          <div className="fit-records" aria-label="Professional fit and evidence">
            <a href={proofAddress("WTH-01", 3)} onClick={e => {if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); inspect("WTH-01", '.fit-records a[href="#record/win-the-handoff/handoff"]', 3)}}>
              <span className="sheet-mono">Operations &amp; facilities</span><strong>Trade access, inspection holds and shift handoffs.</strong><i>Read the floor release ↗</i>
            </a>
            <a href={proofAddress("TRUE-02")} onClick={e => {if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); inspect("TRUE-02", '.fit-records a[href="#record/truemate"]')}}>
              <span className="sheet-mono">Systems implementation</span><strong>Approval rules, state transitions and tested software.</strong><i>Inspect the working local build ↗</i>
            </a>
          </div>
        </div>
        <div className="lab-grid reality-panel-stack">
          <div>
            <DraftingPanel id="study-index" label="F3 / Lab studies">
              <ul className="study-index">{labContent.items.filter(item => item.id !== "LAB-03").map(item => <li key={item.id}>
                <button className="study-select" aria-pressed={labId === item.id} aria-controls="lab-current"
                  onMouseEnter={() => setLabId(item.id)} onFocus={() => setLabId(item.id)} onClick={() => setLabId(item.id)}>
                  <span><small className="sheet-mono">{item.classification}</small>{item.title}</span>
                  <i aria-hidden="true">{labId === item.id ? "●" : "○"}</i>
                </button>
                {labId === item.id && <div className="study-preview"><p>{labNotes[item.id]}</p>
                  <button type="button" aria-haspopup="dialog" aria-label={`Inspect study: ${item.title}`} className="inline-action" onClick={e => {rememberOpener(e); inspect(item.id, labStudyOpener)}}>Inspect study ↗</button>
                </div>}
              </li>)}</ul>
            </DraftingPanel>
          </div>
          <div id="lab-current">
          <ProofWorkbench sheet="F3" id={labId} />
          </div>
        </div>
      </section>
      <section id="contact" data-section="CONTACT" className="sheet-section contact-section">
        <RealityDivider number={4} />
        <DraftingPanel id="contact-note" label="F4 / Correspondence" className="contact-note">
          <div className="contact-invitation">
            <h2 className="chapter-title">Bring me the handoff.</h2>
            <div><p>Hiring for field operations or systems implementation? Tell me what the next team needs to take over and where the handoff breaks down.</p>
              <nav aria-label="Contact and writing"><a className="sheet-action" href={portfolioActions.linkedin.href} target="_blank" rel="noreferrer">Find Brandon on LinkedIn ↗</a>
                <a className="inline-action" href={portfolioActions.substack.href} target="_blank" rel="noreferrer">Read my field notes ↗</a></nav>
            </div>
          </div>
        </DraftingPanel>
      </section>
    </main>
    <DitheredVoxelFooter movedCount={movedCount} onResetGrid={reset} onNavigate={goTo} onHoverTag={() => {}} />
    <ProjectSheet open={Boolean(inspected)} caseRecord={Boolean(project)} title={compare ? "Two ways to release work" : project?.title ?? lab?.title ?? "Proof plate"}
      eyebrow={compare ? "Case comparison" : (inspected ?? "") + " / " + (project?.classification ?? lab?.classification ?? "")}
      onClose={closeRecord} onOpenIndex={onOpenIndex} reality={reality} onCycleReality={cycleReality}
      focusTarget={evidenceStep >= 0 ? "record-" + evidenceSteps[evidenceStep] : undefined}>
      {inspected && <>
        {compare && <p className="compare-intro">The final hood inspection clears floor access. A large shared expense needs majority approval.</p>}
        {project && !compare && <p className="case-lead">{project.id === "WTH-01" ? "Flooring can start after the final hood inspection." : "A large shared expense stays pending until a majority approves."}</p>}
        <RealityProofPlate id={inspected} caption={compare ? project?.title : undefined} />
        {project && <div className="plate-compare">
          <button className="inline-action" type="button" aria-expanded={compare} aria-controls="other-proof"
            onClick={toggleComparison}>{compare ? "Close comparison" : "Compare both cases"} <span aria-hidden="true">{compare ? "−" : "+"}</span></button>
          <div id="other-proof">{comparisonProject && <RealityProofPlate id={comparisonProject.id} caption={comparisonProject.title} />}</div>
        </div>}
        {project?.id === "WTH-01" && <FieldRecord step={evidenceStep} />}
        {project?.id === "TRUE-02" && <ExpenseRecord />}
        {spec && <div className="spec-notes"><h3>{spec.headline}</h3>
          <dl>{spec.items.map(([key, value]) => <div key={key}><dt className="sheet-mono">{key}</dt><dd>{value}</dd></div>)}</dl>
          {project?.id === "WTH-01" && <p className="spec-source">Reconstructed from private field notes. Identifiers and project outcomes are withheld.</p>}
        </div>}
        {lab && <LabRecord id={lab.id} />}
        <a className="record-address" href={proofAddress(inspected, evidenceStep < 0 ? undefined : evidenceStep)}>Permalink to this record</a>
      </>}
    </ProjectSheet>
  </>)
}

export function BeaucoupVoxelPrototype() {
  const [indexOpen, setIndexOpen] = useState(false)
  return <RealityProvider onOpenIndex={()=>setIndexOpen(true)}>
    <DraftingBoard><RealityPortfolio onOpenIndex={() => setIndexOpen(true)} /></DraftingBoard>
    <DrawingIndex open={indexOpen} onClose={()=>setIndexOpen(false)} onNavigate={goTo}/>
  </RealityProvider>
}
