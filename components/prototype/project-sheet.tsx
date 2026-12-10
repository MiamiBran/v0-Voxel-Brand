"use client"

import {
  type PointerEvent,
  type ReactNode,
  type TouchEvent,
  useId,
  useLayoutEffect,
  useRef,
} from "react"
import { labStudyOpener, readProofView, updateProofView, type ProofReturn } from "./proof-address"
import { revealKitchenDrawing } from "./kitchen-section"
import "./reality-mobile.css"
import type { RealitySwitchHandler } from "./reality-provider"

type ProjectSheetProps = {
  open: boolean
  caseRecord?: boolean
  onClose: () => void
  title: string
  eyebrow?: string
  onOpenIndex: () => void
  onCycleReality: RealitySwitchHandler
  reality: "plan" | "field" | "systems"
  focusTarget?: string
  children: ReactNode
}

const mobileViewport = "(max-width: 767px)"
const swipeDistance = 72
const evidenceInset = 8

export function ProjectSheet({ open, caseRecord, onClose, title, eyebrow, children, onOpenIndex, onCycleReality, reality, focusTarget }: ProjectSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const gripStart = useRef<{ id: number; y: number } | null>(null)
  const contentStart = useRef<{ x: number; y: number } | null>(null)
  const startedOutside = useRef(false)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !open) return

    const opener = document.activeElement
    const originHash = window.history.state?.sheetOrigin
    const origin: ProofReturn | undefined = window.history.state?.sheetReturn
    const { scrollX, scrollY } = window
    dialog.showModal()
    const content = dialog.querySelector(".project-sheet__content")
    if (content) content.scrollTop = readProofView().scrollTop ?? 0

    return () => {
      dialog.close()
      const returning = () => origin
        ? window.history.state?.sheetEntry === origin.key
        : typeof originHash === "string" && window.location.hash === originHash
      const restore = () => {
        if (!returning() || document.querySelector("dialog[open]")) return
        // Older Lab history entries can still point to the removed preview button.
        const selector = origin?.opener === '[data-panel="F3-workbench"] .proof-link' ? labStudyOpener : origin?.opener
        const original = selector ? document.querySelector<HTMLElement>(selector) : opener
        // On a phone the case card takes over the desktop fold’s inspection action.
        const target = original instanceof HTMLElement && original.getClientRects().length && !original.closest("[inert]")
          ? original : original?.closest("[data-panel]")?.querySelector<HTMLElement>(".case-button")
        if (target?.isConnected) target.focus({ preventScroll: true })
        window.scrollTo({ left: origin?.x ?? scrollX, top: origin?.y ?? scrollY, behavior: "instant" })
        if (!target?.isConnected) return
        if (origin && origin.width !== window.innerWidth && revealKitchenDrawing(target.closest(".kitchen-section"), true)) return
        const toolbar = document.querySelector(".reality-bar")?.getBoundingClientRect()
        const top = Math.max(0, toolbar?.bottom ?? 0) + 6
        const bottom = window.innerHeight - 6
        if (origin && ((origin.width < 768) !== window.matchMedia(mobileViewport).matches)) {
          target.scrollIntoView({ block: "center", behavior: "instant" })
          const claim = target.closest(".method-record")?.querySelector("h3")
          if (claim) {
            const shift = claim.getBoundingClientRect().top - top
            if (shift < 0 && target.getBoundingClientRect().bottom - shift <= bottom) {
              window.scrollBy({ top: shift, behavior: "instant" })
            }
          }
          return
        }
        // Preserve the saved position when the opener already fits. Tab navigation
        // can leave just a sliver of a newly expanded case control on screen.
        const bounds = target.getBoundingClientRect()
        if (bounds.height > bottom - top) return
        const shift = bounds.top < top ? bounds.top - top : Math.max(0, bounds.bottom - bottom)
        if (shift) window.scrollBy({ top: shift, behavior: "instant" })
      }
      // Fragment traversal can move focus and scroll after dialog cleanup. Read
      // the saved origin again after the browser has restored its history entry.
      if (returning()) {
        restore()
        requestAnimationFrame(() => requestAnimationFrame(restore))
      }
      dialog.style.removeProperty("--pull-distance")
      dialog.removeAttribute("data-pulling")
      gripStart.current = null
      contentStart.current = null
      startedOutside.current = false
    }
  }, [open])

  useLayoutEffect(() => {
    if (!open || !focusTarget || readProofView().scrollTop !== undefined) return
    const target = document.getElementById(focusTarget)
    const content = dialogRef.current?.querySelector<HTMLElement>(".project-sheet__content")
    if (target && content?.contains(target)) {
      target.focus({ preventScroll: true })
      const entry = target.closest(".field-source__entry") ?? target
      content.scrollTop += entry.getBoundingClientRect().top - content.getBoundingClientRect().top - evidenceInset
    }
  }, [open, focusTarget])

  useLayoutEffect(() => {
    if (!open || !caseRecord) return
    const content = dialogRef.current?.querySelector<HTMLElement>(".project-sheet__content")
    if (!content) return
    const isLandscape = () => window.innerWidth > window.innerHeight
    let landscape = isLandscape()
    let readingLine: HTMLElement | null = null
    let alignedToEntry = false

    const rememberReadingLine = () => {
      if (landscape !== isLandscape()) return
      readingLine = null
      alignedToEntry = false
      if (content.scrollTop <= 0) return
      const viewport = content.getBoundingClientRect()
      const heading = focusTarget ? document.getElementById(focusTarget) : null
      const entry = heading?.closest<HTMLElement>(".field-source__entry")
      if (entry && Math.abs(entry.getBoundingClientRect().top - viewport.top - evidenceInset) <= 4) {
        readingLine = entry
        alignedToEntry = true
        return
      }
      const center = (viewport.top + viewport.bottom) / 2
      let nearest = Infinity
      for (const item of content.querySelectorAll<HTMLElement>("h3, h4, li, summary, figcaption, dt, tr, p")) {
        const bounds = item.getBoundingClientRect()
        if (!bounds.height || bounds.top >= viewport.bottom || bounds.bottom <= viewport.top) continue
        const distance = Math.abs((bounds.top + bounds.bottom) / 2 - center)
        if (distance < nearest) {
          nearest = distance
          readingLine = item
        }
      }
    }

    const restoreReadingLine = () => {
      if (landscape === isLandscape()) return
      landscape = isLandscape()
      if (!readingLine?.isConnected) return
      // A shorter drawer can cut off the line even when its scroll offset survives.
      const line = readingLine.getBoundingClientRect()
      const viewport = content.getBoundingClientRect()
      content.scrollTop += alignedToEntry
        ? line.top - viewport.top - evidenceInset
        : (line.top + line.bottom - viewport.top - viewport.bottom) / 2
    }

    rememberReadingLine()
    content.addEventListener("scroll", rememberReadingLine, { passive: true })
    window.addEventListener("resize", restoreReadingLine)
    return () => {
      content.removeEventListener("scroll", rememberReadingLine)
      window.removeEventListener("resize", restoreReadingLine)
    }
  }, [open, caseRecord, focusTarget])

  function saveReadingPosition() {
    const content = dialogRef.current?.querySelector(".project-sheet__content")
    if (content) updateProofView({ scrollTop: content.scrollTop })
  }

  function closeSheet() {
    saveReadingPosition()
    onClose()
  }

  function startPull(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || !window.matchMedia(mobileViewport).matches) return
    if ((event.target as Element).closest("button")) return
    gripStart.current = { id: event.pointerId, y: event.clientY }
    dialogRef.current?.setAttribute("data-pulling", "true")
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function pull(event: PointerEvent<HTMLElement>) {
    const start = gripStart.current
    if (!start || start.id !== event.pointerId) return
    const distance = Math.max(0, event.clientY - start.y)
    dialogRef.current?.style.setProperty("--pull-distance", `${distance}px`)
  }

  function endPull(event: PointerEvent<HTMLElement>) {
    const start = gripStart.current
    if (!start || start.id !== event.pointerId) return
    gripStart.current = null
    const dismiss = event.type === "pointerup" && event.clientY - start.y >= swipeDistance
    const dialog = dialogRef.current
    dialog?.removeAttribute("data-pulling")
    if (!dismiss || !caseRecord) dialog?.style.removeProperty("--pull-distance")
    if (dismiss) closeSheet()
  }

  // At the top of a plate a downward swipe dismisses it. Further down, the
  // same gesture scrolls the drawing and notes back into view.
  function startContentSwipe(event: TouchEvent<HTMLDivElement>) {
    contentStart.current = null
    if (event.touches.length !== 1 || event.currentTarget.scrollTop > 0) return
    if (!window.matchMedia(mobileViewport).matches) return
    const { clientX, clientY } = event.touches[0]
    contentStart.current = { x: clientX, y: clientY }
  }

  function finishContentSwipe(event: TouchEvent<HTMLDivElement>) {
    const start = contentStart.current
    contentStart.current = null
    if (!start || event.touches.length || !event.changedTouches.length) return
    const { clientX, clientY } = event.changedTouches[0]
    const dy = clientY - start.y
    if (event.currentTarget.scrollTop <= 0 && dy >= swipeDistance && dy > Math.abs(clientX - start.x) * 1.5) {
      closeSheet()
    }
  }

  function isBackdrop(event: PointerEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return false
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
    return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom
  }

  return (
    <dialog
      ref={dialogRef}
      id="project-sheet"
      className="project-sheet"
      data-case={caseRecord || undefined}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); closeSheet() }}
      onPointerDown={(event) => { startedOutside.current = isBackdrop(event) }}
      onPointerUp={(event) => {
        if (startedOutside.current && isBackdrop(event)) closeSheet()
        startedOutside.current = false
      }}
    >
      <header
        className="project-sheet__head"
        onPointerDown={startPull}
        onPointerMove={pull}
        onPointerUp={endPull}
        onPointerCancel={endPull}
        onLostPointerCapture={endPull}
      >
        <span className="project-sheet__handle" aria-hidden="true" />
        <div className="project-sheet__heading">
          {eyebrow && <p className="project-sheet__eyebrow">{eyebrow}</p>}
          <h2 id={titleId}>{title}</h2>
        </div>
        <button className="project-sheet__close" type="button" aria-label="Close project sheet" onClick={closeSheet}>
          <span aria-hidden="true">[×]</span>
        </button>
      </header>
      <nav className="proof-tools" aria-label="Drawing tools">
        <button type="button" onClick={onCycleReality}>Change reality · {reality === "systems" ? "System" : reality}</button>
        <button type="button" aria-haspopup="dialog" onClick={event => {
          saveReadingPosition()
          event.currentTarget.focus({ preventScroll: true })
          onOpenIndex()
        }}>Drawing index ↗</button>
      </nav>
      <div
        className="project-sheet__content"
        onTouchStart={startContentSwipe}
        onTouchEnd={finishContentSwipe}
        onTouchCancel={() => { contentStart.current = null }}
      >
        {open && children}
      </div>
    </dialog>
  )
}
