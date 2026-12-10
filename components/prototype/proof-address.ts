"use client"

import { useSyncExternalStore } from "react"

const slugById: Record<string, string> = {
  "WTH-01": "win-the-handoff",
  "TRUE-02": "truemate",
  "LAB-01": "miami-bridge-story",
  "LAB-02": "mindchain",
  "LAB-03": "magic-city",
}
export const evidenceSteps = ["constraints", "ownership", "sequence", "handoff", "revision"]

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
  const [prefix, slug, step] = hash.split("/")
  const id = prefix === "#record" ? Object.keys(slugById).find(id => slugById[id] === slug) : undefined
  return { id, step: id === "WTH-01" ? evidenceSteps.indexOf(step) : -1 }
}

export function moveToAddress(hash: string, openedFromPage = false, replace = false) {
  if (window.location.hash === hash) return
  const state = { ...window.history.state, sheetRecordOpened: openedFromPage, sheetOrigin: openedFromPage ? window.location.hash : null }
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
