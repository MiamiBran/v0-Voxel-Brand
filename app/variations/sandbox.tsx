"use client"

import { useLayoutEffect, useRef, useSyncExternalStore } from "react"
import { ArrowDown, ArrowRight, ArrowUpRight, Hand, Undo2 } from "lucide-react"
import { selectedWorkContent } from "@/lib/site-content"
import { mountBoard } from "./board"
import { BrandMark, FloorPlates, TruemateMark } from "./drawings"
import { InstrumentName, VoxelName } from "./wordmarks"
import type { Variant } from "./field"

export const contactURL = "https://www.linkedin.com/in/brandontbartlett/"

const directions = {
  a: { name: "Plan", title: "Reactive Drafting Sheet" },
  b: { name: "Field", title: "Kinetic Voxel Topography" },
  c: { name: "Systems", title: "Dark Reactive CAD Instrument" },
}
const keys = Object.keys(directions) as Variant[]
const [field, build] = selectedWorkContent.projects

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange)
  return () => window.removeEventListener("hashchange", onChange)
}

function currentDirection(): Variant {
  const key = location.hash.slice(1).toLowerCase() as Variant
  return keys.includes(key) ? key : "a"
}

export function Signature({ variant, role }: { variant: Variant; role?: string }) {
  return (
    <section className="vb-signature">
      <h1>
        {variant === "a" ? (
          <>
            Brandon <em>Bartlett</em>
            <svg viewBox="0 0 500 49" aria-hidden="true">
              <path fill="currentColor" d="M4 41C89 20 332 4 442 5Q496 5 495 10Q496 13 440 29Q435 29 444 25L481 11C366 10 121 27 8 48Q-3 50 4 41Z" />
            </svg>
          </>
        ) : (
          <>
            <span className="sr-only">Brandon Bartlett</span>
            {variant === "b" ? <VoxelName /> : <InstrumentName />}
          </>
        )}
      </h1>
      <p>
        {role ?? "Field Operations & Systems Builder"}
        {role && <span className="jr-specialties">Operations leadership / Product design</span>}
      </p>
    </section>
  )
}

type OpenCase = (event: React.MouseEvent<HTMLAnchorElement>) => void

function Plate({ main, children, onOpen, released }: { main?: boolean; children: React.ReactNode; onOpen?: OpenCase; released?: boolean }) {
  const name = main ? field.title : build.title
  const className = "vb-panel " + (main ? "vb-main" : "vb-secondary")
  const label = main ? `Move ${name}, field method, draft v1` : `Move ${name}, local build`
  const grip = <span className="vb-grip" />
  if (!onOpen) return (
    <button className={className} aria-label={label} aria-describedby="vb-instructions">
      <span className="vb-handle" aria-hidden="true">{grip}</span>
      {children}
    </button>
  )
  return (
    <div className={className}>
      {children}
      <a href={main ? "#win-the-handoff" : "#truemate"} className="plate-link" aria-haspopup="dialog"
        onClick={onOpen} aria-label={main ? `Open ${name}, kitchen floor ${released ? "released" : "on hold"}` : `Open ${name}`}>
        {main && <span className="jr-open"><span>{released ? "Review" : "Inspect"}<span className="jr-subject"> kitchen</span></span> <ArrowUpRight aria-hidden="true" /></span>}
      </a>
      <button type="button" className="vb-handle" aria-label={label} aria-describedby="vb-instructions">{grip}</button>
    </div>
  )
}

export function Plates({ variant, onOpen, released }: { variant: Variant; onOpen?: OpenCase; released?: boolean }) {
  return (
    <>
      <Plate main onOpen={onOpen} released={released}>
        <span className="vb-type">01  Field method</span>
        <strong>{field.title}</strong>
        <span className="vb-status">{onOpen && variant !== "a"
          ? (released ? "Floor released" : "Hood check pending") : "DRAFT v1"}</span>
        <FloorPlates variant={variant} />
        {onOpen && variant === "a" && <span className="jr-pin" data-ready={released}>
          Kitchen floor <b>{released ? "Released" : "Hood check pending"}</b>
        </span>}
        {variant === "a" && <span className="vb-grab-area" aria-hidden="true" />}
      </Plate>
      <Plate onOpen={onOpen}>
        <TruemateMark variant={variant} />
        <strong>{build.title}</strong>
        <span className="vb-status">Local build</span>
        {variant === "a" && <ArrowRight className="vb-arrow" strokeWidth={2.5} aria-hidden="true" />}
        {variant === "a" && <span className="vb-grab-area" aria-hidden="true" />}
      </Plate>
    </>
  )
}

export function Sandbox() {
  const variant = useSyncExternalStore(subscribe, currentDirection, () => "a" as const)
  const board = useRef<HTMLElement>(null)
  useLayoutEffect(() => mountBoard(board.current!, variant), [variant])

  return (
    <main ref={board} className="vb" data-variant={variant}>
      <canvas key={variant} aria-hidden="true" />
      <header className="vb-header">
        <div className="vb-brand"><BrandMark variant={variant} /><span>Bartlett Builds</span></div>
        <nav aria-label="Visual direction">
          {keys.map(key => (
            <a key={key} href={`#${key}`} aria-current={key === variant ? "page" : undefined}
              title={directions[key].title} aria-label={`${directions[key].name} — ${directions[key].title}`}>
              {directions[key].name}
            </a>
          ))}
        </nav>
        <button className="vb-reset" aria-label="Reset panel positions">
          <Undo2 aria-hidden="true" /> <span>Reset</span>
        </button>
      </header>
      <span className="sr-only" aria-live="polite">{directions[variant].name}</span>
      <Signature variant={variant} />
      <Plates variant={variant} />
      {variant === "c" && <div className="vb-datum" aria-hidden="true" />}
      <footer className="vb-footer">
        {variant === "a" ? (
          <button className="vb-work" aria-label={`Focus selected work, ${field.title}`}
            onClick={() => board.current?.querySelector<HTMLButtonElement>(".vb-main")?.focus()}>
            <span>F1</span> Selected work <ArrowDown aria-hidden="true" />
          </button>
        ) : <span>0{keys.indexOf(variant) + 1} / 03</span>}
        <span className="vb-instruction">{variant === "a" && <Hand aria-hidden="true" />}
          <span>Drag the panels</span>
        </span>
        <span id="vb-instructions" className="sr-only">
          Drag freely or use arrow keys to move. Hold Shift for larger steps. Home returns a panel to its starting point.
        </span>
        <a href={contactURL} target="_blank" rel="noopener noreferrer" aria-label="Contact Brandon on LinkedIn">
          Contact <ArrowUpRight aria-hidden="true" />
        </a>
      </footer>
    </main>
  )
}
