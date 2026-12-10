"use client"

import { useEffect, useState, type CSSProperties } from "react"
import { useReality } from "./reality-provider"

const marker: Record<string, string> = { work: "F1", approach: "F2", lab: "F3", contact: "F4" }

export function SheetPosition() {
  const { reality } = useReality()
  const [position, setPosition] = useState({ section: "top", percent: 0 })
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".sheet-section[id]"))
    let frame = 0
    function measure() {
      frame = 0
      const viewport = document.documentElement
      const range = Math.max(1, viewport.scrollHeight - window.innerHeight)
      const percent = Math.min(100, Math.max(0, Math.round(window.scrollY / range * 100)))
      const section = sections.reduce((current, el) =>
        el.getBoundingClientRect().top <= window.innerHeight * .35 ? el.id : current, "top")
      setPosition(prev => prev.section === section && prev.percent === percent ? prev : { section, percent })
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <aside className="sheet-position" data-cover={position.section === "top"} aria-label="Sheet position">
      <span>{marker[position.section] ?? "Cover"} / {position.section === "top" ? "Index" : position.section}</span>
      <span className="sheet-position__meter" aria-hidden="true"><i style={{ "--progress": position.percent / 100 } as CSSProperties} /></span>
      <span>{reality === "systems" ? "Y" : "Sheet"} {position.percent}%</span>
    </aside>
  )
}
