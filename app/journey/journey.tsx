"use client"

import { ArrowDown, ArrowUpRight, Hand, Menu, Undo2, X } from "lucide-react"
import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { mountBoard, type BoardMemory } from "../variations/board"
import { BrandMark } from "../variations/drawings"
import { contactURL, Plates, Signature } from "../variations/sandbox"
import { CaseStudy, Kitchen, TruematePreview } from "./study"
import { mountPassage } from "./passage"
import { RealitySwitch, useReality } from "./reality"
import { Experience, Perspective, Product, Closing } from "./portfolio"

const variants = { plan: "a", field: "b", systems: "c" } as const
const sections = [
  ["plan", "Cover"], ["field", "Win the Handoff"], ["experience", "Experience"],
  ["systems", "Truemate"], ["contact", "Contact"],
]

function Index() {
  const index = useRef<HTMLDetailsElement>(null)
  useLayoutEffect(() => {
    const el = index.current!
    function dismiss(e: Event) {
      if (!el.contains(e.target as Node)) el.open = false
    }
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("focusin", dismiss)
    return () => {
      document.removeEventListener("pointerdown", dismiss)
      document.removeEventListener("focusin", dismiss)
    }
  }, [])
  return (
    <details className="jr-index" ref={index} onKeyDown={e => {
      if (e.key === "Escape") {
        e.currentTarget.open = false
        e.currentTarget.querySelector("summary")?.focus({ preventScroll: true })
      }
    }}>
      <summary aria-label="Page index"><span>Index</span><Menu aria-hidden="true" /></summary>
      <div role="navigation" aria-label="Sections">
        {sections.map(([id, name], i) => (
          <a href={"#" + id} key={id} onClick={() => { index.current!.open = false }}>
            <small>0{i}</small>{name}<ArrowDown aria-hidden="true" />
          </a>
        ))}
      </div>
    </details>
  )
}

function Contact() {
  return (
    <a className="jr-contact" href={contactURL}
      target="_blank" rel="noopener noreferrer" aria-label="Contact Brandon on LinkedIn">
      Contact <ArrowUpRight aria-hidden="true" />
    </a>
  )
}

type Project = "win-the-handoff" | "truemate"
function currentProject(): Project | null {
  const hash = location.hash.slice(1)
  return hash === "win-the-handoff" || hash === "truemate" ? hash : null
}

function Sheet({ project, close, control, children }: {
  project: Project; close: () => void; control: ReactNode; children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    el.querySelector<HTMLButtonElement>(".jr-close")?.focus({ preventScroll: true })
    return () => el.close()
  }, [])
  return (
    <dialog ref={dialog} className="jr-sheet" aria-labelledby="jr-title" data-project={project}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="jr-paper">
        <div className="jr-tools">
          <Contact />
          {control}
          <button className="jr-close" onClick={close} aria-label="Close project"><span>Close</span> <X aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

const access = {
  plan: "The hood crew needs floor space for a ladder. Their final check comes before the flooring crew moves in.",
  field: "Two crews need the same kitchen. If flooring starts now, the hood crew loses ladder access for its final check.",
  systems: "Eight overhead steps control one release. The last open item is the hood check. Until it passes, flooring waits.",
}

export function Journey() {
  const root = useRef<HTMLElement>(null)
  const opener = useRef<{ link: HTMLAnchorElement; progress: number } | null>(null)
  const placement = useRef<BoardMemory>({ offsets: {} })
  const [project, setProject] = useState<Project | null>(null)
  const [released, setReleased] = useState(false)
  const [approved, setApproved] = useState(false)
  const { reality, cycleReality } = useReality()
  const variant = variants[reality]
  const control = <RealitySwitch reality={reality} cycleReality={cycleReality} />

  useLayoutEffect(() => {
    const el = root.current!
    const unmount = mountBoard(el.querySelector<HTMLElement>("#plan")!, variant, placement.current)
    const stop = mountPassage(el, variant)
    return () => {
      unmount()
      stop()
    }
  }, [variant])

  useLayoutEffect(() => {
    const sync = () => setProject(currentProject())
    sync()
    window.addEventListener("popstate", sync)
    window.addEventListener("hashchange", sync)
    return () => {
      window.removeEventListener("popstate", sync)
      window.removeEventListener("hashchange", sync)
    }
  }, [])

  useLayoutEffect(() => {
    if (project || !opener.current) return
    // A screen turn can change the cover height while a project is open.
    const { link, progress } = opener.current
    const frame = requestAnimationFrame(() => {
      const height = root.current!.querySelector<HTMLElement>("#plan")!.offsetHeight
      const position = progress <= 1 ? height * progress : window.scrollY
      window.scrollTo({ top: position, behavior: "instant" })
      link.focus({ preventScroll: true })
      opener.current = null
    })
    return () => cancelAnimationFrame(frame)
  }, [project])

  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    opener.current = {
      link: event.currentTarget,
      progress: window.scrollY / root.current!.querySelector<HTMLElement>("#plan")!.offsetHeight,
    }
    history.pushState({ fromJourney: true }, "", event.currentTarget.hash)
    setProject(currentProject())
  }

  function close() {
    if (history.state?.fromJourney) history.back()
    else {
      history.replaceState(null, "", location.pathname + location.search)
      const link = root.current!.querySelector<HTMLAnchorElement>(`.plate-link[href="#${project}"]`)!
      opener.current = { link, progress: 0 }
      setProject(null)
    }
  }

  function vote() { setApproved(value => !value) }
  return (
    <main className="journey" ref={root} data-reality={reality}>
      <section id="plan" className="vb" data-variant={variant} aria-label="Cover">
        <canvas aria-hidden="true" />
        <header className="vb-header">
          <a className="vb-brand" href="#plan" aria-label="Bartlett Builds, return to cover">
            <BrandMark variant={variant} /><span>Bartlett Builds</span>
          </a>
          {control}
          <div className="jr-options">
            <button className="vb-reset" aria-label="Reset panel positions">
              <Undo2 aria-hidden="true" /> <span>Reset</span>
            </button>
            <Index />
          </div>
        </header>
        <Signature variant={variant} role="Commercial Superintendent" />
        <Plates variant={variant} onOpen={open} released={released} />
        {variant === "c" && <div className="vb-datum" aria-hidden="true" />}
        <footer className="vb-footer">
          <a className="vb-work" href="#field"><span>01</span> Selected work <ArrowDown aria-hidden="true" /></a>
          <span className="vb-instruction"><Hand aria-hidden="true" /><span>Drag the grips</span></span>
          <span id="vb-instructions" className="sr-only">
            Drag the grip or use arrow keys to move. Hold Shift for larger steps. Home resets the panel.
          </span>
          <Contact />
        </footer>
      </section>
      <section id="field" tabIndex={-1} aria-labelledby="field-title" data-released={released}>
        <div className="field-world">
          <canvas aria-hidden="true" />
          <div className="field-story">
            <div className="field-question">
              <p className="jr-tag"><span>01</span> Win the Handoff</p>
              <h2 id="field-title">{released
                ? <>The floor crew<br />can <em>start.</em></>
                : <>Can the floor<br />crew <em>start?</em></>}</h2>
            </div>
            <a className="field-art" href="#win-the-handoff" onClick={open}
              aria-label={released ? "Review the kitchen floor release" : "Inspect the kitchen floor and overhead work"} aria-haspopup="dialog">
              <Kitchen released={released} />
            </a>
            <div className="field-answer">
              <p>{released
                ? "The hood check is complete. The ladder is out, and the flooring crew has the kitchen to itself."
                : <Perspective reality={reality} lines={access} />}</p>
              <a className="jr-action" href="#win-the-handoff" onClick={open} aria-haspopup="dialog">
                {released ? "Review the sequence" : "Inspect the handoff"} <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <footer className="field-foot">
            <span>01 <span>／</span> Reconstruction</span>
            <a className="jr-next" href="#experience">Experience <ArrowDown aria-hidden="true" /></a>
          </footer>
          <div className="jr-trace" aria-hidden="true">
            <span>Kitchen access <b>{released ? "Floor released" : "Hood check pending"}</b></span>
          </div>
        </div>
      </section>
      <Experience reality={reality} />
      <Product reality={reality} approved={approved} vote={vote} open={open} />
      <Closing reality={reality} />
      {project && (
        <Sheet project={project} close={close} control={control}>
          {project === "win-the-handoff"
            ? <CaseStudy released={released} toggle={() => setReleased(value => !value)} />
            : <TruematePreview approved={approved} toggle={vote} />}
        </Sheet>
      )}
    </main>
  )
}
