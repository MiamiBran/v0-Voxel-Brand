"use client"

import { type MouseEvent, useSyncExternalStore } from "react"

const slugById: Record<string, string> = {
  "WTH-01": "win-the-handoff",
  "TRUE-02": "truemate",
  "LAB-01": "miami-bridge-story",
  "LAB-02": "mindchain",
  "LAB-03": "magic-city",
}
export const evidenceSteps = ["constraints", "ownership", "sequence", "handoff", "revision"]
export const labStudyOpener = ".study-preview .inline-action"

export function proofAddress(id: string, step?: number) {
  return "#record/" + slugById[id] + (step === undefined ? "" : "/" + evidenceSteps[step])
}

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener)
  window.addEventListener("popstate", listener)
  window.addEventListener("sheet-address", listener)
  return () => {
    window.removeEventListener("hashchange", listener)
    window.removeEventListener("popstate", listener)
    window.removeEventListener("sheet-address", listener)
  }
}

export function useProofAddress() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "")
  const comparisonOpen = useSyncExternalStore(subscribe, () => readProofView().comparisonOpen === true, () => false)
  const [prefix, slug, step] = hash.split("/")
  const id = prefix === "#record" ? Object.keys(slugById).find(id => slugById[id] === slug) : undefined
  return { id, step: id === "WTH-01" ? evidenceSteps.indexOf(step) : -1, comparisonOpen }
}

export type ProofReturn = { key: string; opener: string; x: number; y: number; width: number }
type ProofView = {
  alternatePlates?: Record<string, boolean>
  comparisonOpen?: boolean
  overheadSequenceOpen?: boolean
  scrollTop?: number
}

export function readProofView(): ProofView {
  return typeof window === "undefined" ? {} : window.history.state?.sheetView ?? {}
}

export function updateProofView(view: ProofView) {
  if (!window.location.hash.startsWith("#record/")) return
  window.history.replaceState({ ...window.history.state, sheetView: { ...readProofView(), ...view } }, "")
  if (view.comparisonOpen !== undefined) window.dispatchEvent(new Event("sheet-address"))
}

export function moveToAddress(hash: string, opener?: string, replace = false) {
  if (window.location.hash === hash) return
  const previous = window.history.state
  let origin: ProofReturn | null = null
  if (opener) {
    const key: string = previous?.sheetEntry ?? Math.random().toString(36).slice(2)
    window.history.replaceState({ ...previous, sheetEntry: key }, "")
    origin = { key, opener, x: window.scrollX, y: window.scrollY, width: window.innerWidth }
  }
  const state = { ...previous, sheetEntry: null, sheetReturn: origin, sheetView: null, sheetRecordOpened: Boolean(opener), sheetOrigin: opener ? window.location.hash : null }
  if (replace) window.history.replaceState(state, "", hash)
  else window.history.pushState(state, "", hash)
  window.dispatchEvent(new Event("sheet-address"))
}

export function focusSheetSection(id: string, smooth: boolean) {
  const section = document.getElementById(id)
  if (!section) return
  section.tabIndex = -1
  section.focus({ preventScroll: true })
  section.scrollIntoView({
    behavior: smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
  })
}

export function revealFocusedEvidence(action: HTMLButtonElement, context: Element | null | undefined) {
  if (!context || !action.matches(":focus-visible")) return

  requestAnimationFrame(() => {
    if (document.activeElement !== action || !context.isConnected) return

    const top = (document.querySelector(".reality-bar")?.getBoundingClientRect().bottom ?? 0) + 6
    const margin = parseFloat(getComputedStyle(action).scrollMarginBottom) || 0
    const bottom = window.innerHeight - Math.max(8, margin)
    const minScroll = action.getBoundingClientRect().bottom - bottom
    const maxScroll = context.getBoundingClientRect().top - top
    if (minScroll > maxScroll) return

    // Override native centering when the evidence and its action fit together.
    window.scrollBy({ top: Math.min(maxScroll, Math.max(0, minScroll)), behavior: "instant" })
  })
}

export function followSheetLink(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const hash = event.currentTarget.hash
  event.preventDefault()
  moveToAddress(hash)
  requestAnimationFrame(() => focusSheetSection(hash.slice(1), true))
}
