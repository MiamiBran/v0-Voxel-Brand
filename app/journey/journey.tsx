"use client"

import { ArrowDown, ArrowUp, ArrowUpRight, Hand, Undo2, X } from "lucide-react"
import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { mountBoard } from "../variations/board"
import { BrandMark } from "../variations/drawings"
import { contactURL, Plates, Signature } from "../variations/sandbox"
import { CaseStudy, Kitchen, TruematePreview } from "./study"
import { mountPassage } from "./passage"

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

function Sheet({ project, close, children }: { project: Project; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    el.querySelector("button")?.focus({ preventScroll: true })
    return () => el.close()
  }, [])
  return (
    <dialog ref={dialog} className="jr-sheet" aria-labelledby="jr-title" data-project={project}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="jr-paper">
        <div className="jr-tools">
          <span>{project === "win-the-handoff" ? "01 ／ Field method" : "02 ／ Systems"}</span>
          <Contact />
          <button onClick={close} aria-label="Close project">Close <X aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Journey() {
  const root = useRef<HTMLElement>(null)
  const opener = useRef<{ link: HTMLAnchorElement; progress: number } | null>(null)
  const [field, setField] = useState(false)
  const [project, setProject] = useState<Project | null>(null)
  const [released, setReleased] = useState(false)

  useLayoutEffect(() => {
    const el = root.current!
    const unmount = mountBoard(el.querySelector<HTMLElement>("#plan")!, "a")
    const stop = mountPassage(el, setField)
    const sync = () => setProject(currentProject())
    sync()
    window.addEventListener("popstate", sync)
    window.addEventListener("hashchange", sync)
    return () => {
      unmount()
      stop()
      window.removeEventListener("popstate", sync)
      window.removeEventListener("hashchange", sync)
    }
  }, [])

  useLayoutEffect(() => {
    if (project || !opener.current) return
    // History traversal restores the old pixel offset after popstate. Reapply
    // the reading position against the new cover height after a screen turn.
    const { link, progress } = opener.current
    const frame = requestAnimationFrame(() => {
      const height = root.current!.querySelector<HTMLElement>("#plan")!.offsetHeight
      window.scrollTo({ top: height * progress, behavior: "instant" })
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

  return (
    <main className="journey" ref={root} data-chapter={field ? "field" : "plan"}>
      <section id="plan" className="vb" data-variant="a" aria-label="Plan">
        <canvas aria-hidden="true" />
        <header className="vb-header">
          <div className="vb-brand"><BrandMark variant="a" /><span>Bartlett Builds</span></div>
          <nav aria-label="Chapters">
            <a href="#plan" aria-current={!field ? "location" : undefined}>Plan</a>
            <a href="#field" aria-current={field ? "location" : undefined}>Field</a>
            <a href="#truemate" aria-haspopup="dialog" onClick={open}>Systems</a>
          </nav>
          <button className="vb-reset" aria-label="Reset panel positions" hidden={field}>
            <Undo2 aria-hidden="true" /> <span>Reset</span>
          </button>
          {field && <a className="jr-up" href="#plan" aria-label="Return to Plan"><ArrowUp /><span>Top</span></a>}
        </header>
        <Signature variant="a" />
        <Plates variant="a" onOpen={open} released={released} />
        <footer className="vb-footer">
          <a className="vb-work" href="#field"><span>F1</span> Follow the floor <ArrowDown aria-hidden="true" /></a>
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
              <p className="jr-tag"><span>F1</span> Win the Handoff</p>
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
                : "On a commercial remodel, two crews needed the same kitchen. Starting the floor would cut off access to the hood."}</p>
              <a className="jr-action" href="#win-the-handoff" onClick={open} aria-haspopup="dialog">
                {released ? "Review the sequence" : "Inspect the handoff"} <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <footer className="field-foot">
            <span>F1 <span>／</span> Reconstruction</span>
            <a className="jr-next" href="#truemate" aria-haspopup="dialog" onClick={open}>
              <span>From field to </span>Systems <ArrowUpRight aria-hidden="true" />
            </a>
            <Contact />
          </footer>
          <div className="jr-trace" aria-hidden="true">
            <span>Kitchen access <b>{released ? "Floor released" : "Hood check pending"}</b></span>
          </div>
        </div>
      </section>
      {project && (
        <Sheet project={project} close={close}>
          {project === "win-the-handoff"
            ? <CaseStudy released={released} toggle={() => setReleased(value => !value)} />
            : <TruematePreview released={released} />}
        </Sheet>
      )}
    </main>
  )
}
