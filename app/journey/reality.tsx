"use client"

import { useCallback, useEffect, useId, useRef, useState, type MouseEventHandler } from "react"
import { flushSync } from "react-dom"
import "./reality.css"

export type Reality = "plan" | "field" | "systems"
const next: Record<Reality, Reality> = { plan: "field", field: "systems", systems: "plan" }
const duration = 330

type SwitchProps = {
  reality: Reality
  cycleReality: MouseEventHandler<HTMLButtonElement>
}

// The edition is independent of scroll position, the open case and its decisions.
export function useReality(): SwitchProps {
  const [reality, setReality] = useState<Reality>("plan")
  const target = useRef<Reality>("plan")
  const active = useRef<AbortController | null>(null)

  useEffect(() => () => active.current?.abort(), [])

  const cycleReality = useCallback<SwitchProps["cycleReality"]>(event => {
    const button = event.currentTarget
    const dialog = button.closest<HTMLDialogElement>(".jr-sheet[open]")
    const root = document.documentElement
    const destination = next[target.current]
    target.current = destination
    const interrupted = Boolean(active.current)
    active.current?.abort()

    const controller = new AbortController()
    const { signal } = controller
    active.current = controller
    const finish = () => controller.abort()
    signal.addEventListener("abort", () => {
      delete root.dataset.realityTransition
      root.style.removeProperty("--jr-outgoing")
      active.current = null
    }, { once: true })

    // Sample at the actual swap so scrolling during the wipe always wins.
    function apply() {
      if (signal.aborted) return
      const { scrollX, scrollY } = window
      const innerY = dialog?.scrollTop
      flushSync(() => setReality(destination))
      if (window.scrollY !== scrollY || window.scrollX !== scrollX) {
        window.scrollTo({ top: scrollY, left: scrollX, behavior: "instant" })
      }
      if (dialog?.open && innerY !== undefined) dialog.scrollTop = innerY
    }

    // A second press advances from the requested edition, even before the first swap.
    if (interrupted || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply()
      finish()
      return
    }

    root.style.setProperty("--jr-outgoing", getComputedStyle(button).getPropertyValue("--ink-black"))
    const liveSurface = dialog || (window.scrollY > 0 && matchMedia("(pointer: coarse)").matches)
    if (!liveSurface && typeof document.startViewTransition === "function") {
      root.dataset.realityTransition = "journey"
      const transition = document.startViewTransition(apply)
      signal.addEventListener("abort", () => transition.skipTransition(), { once: true })
      transition.ready.catch(() => {}) // A skipped snapshot still runs its update.
      transition.finished.then(finish, finish)
      window.addEventListener("scroll", () => transition.skipTransition(), { passive: true, signal })
      // During a snapshot some engines deliver a repeat click to the root.
      document.addEventListener("click", e => {
        if (e.target !== root || !button.isConnected || document.querySelector("dialog:modal")) return
        const box = button.getBoundingClientRect()
        if (e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom) {
          button.click()
        }
      }, { signal })
      return
    }

    // A native modal sits above the document. Wipe its surface in the top layer
    // too, keeping the original controls and scroll container alive throughout.
    root.dataset.realityTransition = "journey-shutter"
    const swap = window.setTimeout(apply, duration / 2)
    const end = window.setTimeout(finish, duration)
    signal.addEventListener("abort", () => {
      clearTimeout(swap)
      clearTimeout(end)
    }, { once: true })
  }, [])

  return { reality, cycleReality }
}

function InkEdge() {
  const ink = useId()
  return (
    <svg className="jr-ink-edge" viewBox="0 0 80 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <filter id={ink} x="-50%" y="-5%" width="200%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.001 0.055" numOctaves="1" seed="7" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" xChannelSelector="R" yChannelSelector="G" scale="40" />
        </filter>
      </defs>
      <g filter={`url(#${ink})`} fill="currentColor">
        <path d="M29 -10h8v1020h-8z M43 -10h1v1020h-1z" />
        <path d="M4 110h59v3H4zm10 215h39v10H14zm-9 346h72v3H5zm1 195h49v6H6z" />
      </g>
      <path stroke="currentColor" strokeWidth="32" strokeDasharray="1.5 6.5" d="M17 0v1000" />
    </svg>
  )
}

export function RealitySwitch({ reality, cycleReality }: SwitchProps) {
  return (
    <button type="button" className="reality-switch" onClick={cycleReality}
      aria-label={`Change reality. Current ${reality}. Switch to ${next[reality]}.`}>
      <span className="jr-cube" aria-hidden="true">
        <span><i /><i /><i /><i /><i /><i /></span>
      </span>
      <span>Change reality</span>
      <span className="jr-mode" aria-live="polite" aria-atomic="true">{reality}</span>
      <InkEdge />
    </button>
  )
}
