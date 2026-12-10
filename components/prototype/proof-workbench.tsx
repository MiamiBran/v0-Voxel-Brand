"use client"

import { useEffect, useId, useRef, useState } from "react"
import { DraftingPanel } from "./drafting-board"
import { RealityProofPlate } from "./reality-assets"

export function ProofWorkbench({ id, sheet }: {id: string; sheet: "F1" | "F3"}) {
  const [visible, setVisible] = useState(true)
  const workPreview = sheet === "F1"
  const dismissLabel = workPreview ? "Dismiss drawing" : "Dismiss workbench window"
  const restoreLabel = workPreview ? "Restore drawing" : "Restore workbench window"
  const patternId = useId()
  const content = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  function revealFocusedControl() {
    const control = toggle.current
    if (!workPreview || !control?.matches(":focus-visible")) return

    requestAnimationFrame(() => {
      if (document.activeElement !== control) return
      const masthead = document.querySelector(".reality-bar")
      if (!masthead) return

      const offset = control.getBoundingClientRect().top - masthead.getBoundingClientRect().bottom - 6
      if (offset < 0) window.scrollBy({ top: offset, behavior: "instant" })
    })
  }

  function togglePreview() {
    setVisible(current => !current)
    if (!workPreview || visible) return
    requestAnimationFrame(() => {
      const drawing = content.current
      if (!drawing?.firstElementChild) return
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
      drawing.parentElement?.scrollIntoView({ block: "nearest", behavior })
    })
  }

  useEffect(() => {
    const node = content.current
    if (!node) return
    let visibleOnSheet = false
    const update = () => node.style.setProperty("--workbench-play", visibleOnSheet && !document.hidden ? "running" : "paused")
    const observer = new IntersectionObserver(([entry]) => {
      visibleOnSheet = entry.isIntersecting
      update()
    })
    observer.observe(node)
    document.addEventListener("visibilitychange", update)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", update)
    }
  }, [])
  return (
    <DraftingPanel id={sheet + "-workbench"} className="proof-workbench"
      label={workPreview ? (id === "WTH-01" ? "Win the Handoff / Drawing preview" : "Truemate / Drawing preview") : "F3 / WORKBENCH"}
      control={
        <button type="button" ref={toggle} className="window-control" aria-expanded={visible}
          aria-controls={patternId+"-sheet"} aria-label={visible ? dismissLabel : restoreLabel}
          onClick={togglePreview} onFocus={revealFocusedControl}>
          {visible ? "[×]" : workPreview ? "Restore" : "[+]"}
        </button>
      }>
      <div ref={content} id={patternId+"-sheet"}>
      {visible ? <RealityProofPlate id={id} preview={workPreview} /> : !workPreview && <div className="bench-fallback">
        <svg viewBox="0 0 300 140" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
          <defs><pattern id={patternId} width="15" height="15" patternUnits="userSpaceOnUse"><path d="M0 3V0h3" fill="none" stroke="currentColor" strokeWidth=".6"/></pattern></defs>
          <rect width="300" height="140" fill={`url(#${patternId})`} opacity=".45"/>
          <g fill="none" stroke="currentColor" strokeWidth=".9">
            {id === "LAB-01" ? <>
              <path d="M24 92h251m-243 4h235M73 95l13-59h4l10 59m91 0 13-59h4l10 59M38 91l49-50 78 50 41-50 53 50" />
              <path className="bench-sweep" d="M37 42v65" strokeDasharray="2 3" />
            </> : [0,1,2].map(i => <g key={i} transform={`translate(0,${i * -14})`}><path d="M81 91l68 -31 70 31 -70 33z"/><path d="M81 91v6l68 33 70 -33v-6M149 124v6"/></g>)}
            {id !== "LAB-01" && <path className="bench-sweep" d="M50 30v96" strokeDasharray="2 3"/>}
          </g>
        </svg>
        <button className="proof-link" onClick={() => { setVisible(true); toggle.current?.focus({ preventScroll: true }) }}>Restore drawing <span aria-hidden="true">↗</span></button>
      </div>}
      </div>
    </DraftingPanel>
  )
}
