"use client"

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { PortfolioShell, useRotation } from "@/components/portfolio-shell"
import { ViewModeToggle } from "@/components/view-mode-toggle"
import { FieldSequencePlate, TechnicalArchitecturePlate } from "@/components/evidence-plates"
import { DitheredVoxelFooter } from "@/components/prototype/dithered-voxel-footer"
import { useHydrated } from "@/hooks/use-hydrated"
import {
  aboutContent,
  approachContent,
  contactSectionContent,
  heroSectionContent,
  labContent,
  portfolioActions,
  selectedWorkContent,
  type ViewMode,
} from "@/lib/site-content"

const LEVELS = heroSectionContent.drawingLevels
type Target = "work" | "approach" | "lab" | "about" | "contact"

interface Offset {
  x: number
  y: number
  z: number
}

const GRID_STEP = 20

/* ============================================================================
   WHOLE-PAGE GRID-LOCKED DRAFTING BOARD CONTEXT
   Snaps every draggable panel directly onto the page's visible 20px `.grid-paper`
   lines, tracks global z-order, and powers the precision reticle cursor.
============================================================================ */
interface BoardContextValue {
  offsets: Record<string, Offset>
  resetAll: () => void
  movedCount: number
  updateOffset: (id: string, x: number, y: number) => void
  bringToFront: (id: string) => void
  setCursorTag: (tag: string) => void
  draggingId: string | null
  setDraggingId: (id: string | null) => void
}

const BoardContext = createContext<BoardContextValue | null>(null)

function useBoard() {
  const ctx = useContext(BoardContext)
  if (!ctx) throw new Error("useBoard must be used within BoardContext")
  return ctx
}

function EditablePanel({
  id,
  label,
  className = "",
  accentColor,
  cursorHint = "DRAG ON GRID",
  children,
}: {
  id: string
  label: string
  className?: string
  accentColor?: string
  cursorHint?: string
  children: ReactNode
}) {
  const { offsets, updateOffset, bringToFront, setCursorTag, draggingId, setDraggingId } = useBoard()
  const pos = offsets[id] ?? { x: 0, y: 0, z: 1 }
  const isDragging = draggingId === id
  const isMoved = pos.x !== 0 || pos.y !== 0

  const panelRef = useRef<HTMLDivElement>(null)
  const dragOrigin = useRef<{
    startX: number
    startY: number
    origX: number
    origY: number
    baseDocX: number
    baseDocY: number
  } | null>(null)

  const onGripDown = (e: React.PointerEvent) => {
    if (window.innerWidth < 768) return
    e.preventDefault()
    e.stopPropagation()
    bringToFront(id)
    setDraggingId(id)
    setCursorTag("SNAP 20PX")

    const rect = panelRef.current?.getBoundingClientRect()
    const currentDocX = (rect?.left ?? 0) + window.scrollX
    const currentDocY = (rect?.top ?? 0) + window.scrollY

    dragOrigin.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      baseDocX: currentDocX - pos.x,
      baseDocY: currentDocY - pos.y,
    }
  }

  useEffect(() => {
    if (!isDragging) return
    const onMove = (e: PointerEvent) => {
      const origin = dragOrigin.current
      if (!origin) return
      const targetDocX = origin.baseDocX + origin.origX + (e.clientX - origin.startX)
      const targetDocY = origin.baseDocY + origin.origY + (e.clientY - origin.startY)

      const snappedDocX = Math.round((targetDocX + 1) / GRID_STEP) * GRID_STEP - 1
      const snappedDocY = Math.round((targetDocY + 1) / GRID_STEP) * GRID_STEP - 1

      updateOffset(id, Math.round(snappedDocX - origin.baseDocX), Math.round(snappedDocY - origin.baseDocY))
    }
    const onUp = () => {
      dragOrigin.current = null
      setDraggingId(null)
      setCursorTag("")
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
  }, [id, isDragging, setCursorTag, setDraggingId, updateOffset])

  return (
    <div
      ref={panelRef}
      data-dragging={isDragging}
      data-moved={isMoved}
      onPointerDown={() => bringToFront(id)}
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        zIndex: isDragging ? 60 : pos.z,
      }}
      className={`editable-panel border border-border bg-card/96 backdrop-blur-[1px] ${className}`}
    >
      {accentColor ? <div className="h-[3px] w-full" style={{ backgroundColor: accentColor }} /> : null}
      <div
        onPointerDown={onGripDown}
        onMouseEnter={() => setCursorTag(cursorHint)}
        onMouseLeave={() => {
          if (!isDragging) setCursorTag("")
        }}
        className="editable-grip flex items-center justify-between gap-3 border-b border-border/80 px-3 py-1.5 font-mono text-[8.5px] tracking-[0.11em] text-foreground/48 select-none"
      >
        <span className="flex items-center gap-2">
          <span className="inline-grid grid-cols-2 gap-[2px] opacity-55" aria-hidden="true">
            <span className="h-[2px] w-[2px] bg-current" />
            <span className="h-[2px] w-[2px] bg-current" />
            <span className="h-[2px] w-[2px] bg-current" />
            <span className="h-[2px] w-[2px] bg-current" />
          </span>
          <span>{label}</span>
        </span>
        <span className="hidden md:inline tabular-nums">
          {isMoved ? `GRID ${pos.x >= 0 ? "+" : ""}${pos.x}, ${pos.y >= 0 ? "+" : ""}${pos.y}` : "GRID / DRAG"}
        </span>
      </div>
      {children}
    </div>
  )
}

/* ============================================================================
   SOLID-OCCLUDING ISOMETRIC VOXEL CUBE
============================================================================ */
const isoProject = (x: number, y: number, z: number, scale: number, rotation: number) => {
  const radians = (rotation * Math.PI) / 180
  const rotatedX = x * Math.cos(radians) - y * Math.sin(radians)
  const rotatedY = x * Math.sin(radians) + y * Math.cos(radians)
  return {
    sx: (rotatedX - rotatedY) * scale * 0.866,
    sy: (rotatedX + rotatedY) * scale * 0.5 - z * scale,
  }
}

function OccludingIsoCube({
  x,
  y,
  z,
  color,
  scale,
  rotation,
  active,
}: {
  x: number
  y: number
  z: number
  color: string
  scale: number
  rotation: number
  active: boolean
}) {
  const v = [
    isoProject(x, y, z, scale, rotation),
    isoProject(x + 1, y, z, scale, rotation),
    isoProject(x + 1, y + 1, z, scale, rotation),
    isoProject(x, y + 1, z, scale, rotation),
    isoProject(x, y, z + 1, scale, rotation),
    isoProject(x + 1, y, z + 1, scale, rotation),
    isoProject(x + 1, y + 1, z + 1, scale, rotation),
    isoProject(x, y + 1, z + 1, scale, rotation),
  ]
  const topFace = `${v[4].sx},${v[4].sy} ${v[5].sx},${v[5].sy} ${v[6].sx},${v[6].sy} ${v[7].sx},${v[7].sy}`
  const leftFace = `${v[0].sx},${v[0].sy} ${v[3].sx},${v[3].sy} ${v[7].sx},${v[7].sy} ${v[4].sx},${v[4].sy}`
  const rightFace = `${v[1].sx},${v[1].sy} ${v[5].sx},${v[5].sy} ${v[6].sx},${v[6].sy} ${v[2].sx},${v[2].sy}`
  const strokeWidth = active ? 1.55 : 0.78

  return (
    <g opacity={active ? 1 : 0.28}>
      {active ? (
        <>
          <polygon points={leftFace} fill="var(--background)" />
          <polygon points={rightFace} fill="var(--background)" />
          <polygon points={topFace} fill="var(--background)" />
        </>
      ) : null}
      <polygon points={leftFace} fill={active ? color : "none"} fillOpacity={active ? 0.18 : 0} stroke={color} strokeWidth={strokeWidth * 0.65} />
      <polygon points={rightFace} fill={active ? color : "none"} fillOpacity={active ? 0.1 : 0} stroke={color} strokeWidth={strokeWidth * 0.52} />
      <polygon points={topFace} fill={active ? color : "none"} fillOpacity={active ? 0.3 : 0} stroke={color} strokeWidth={strokeWidth} />
    </g>
  )
}

/* ============================================================================
   HERO SECTION
   - Subtle inline layer control telemetry (not a heavy box) with clear user
     prompt explaining why to switch PLAN <-> FIELD
   - Dynamic overprint reads WORK / APPROACH / ABOUT & BEST FIT / CONTACT
   - Active selection highlighted, unselected dimmed (focus mode)
============================================================================ */
const HERO_OVERPRINT_WORDS: Record<string, { top: string; bottom: string }> = {
  F1: { top: "WORK", bottom: "SELECTED" },
  F2: { top: "APPROACH", bottom: "SEQUENCE" },
  F3: { top: "ABOUT", bottom: "BEST FIT" },
  F4: { top: "CONTACT", bottom: "HANDOFF" },
}

function HeroSectionPrototype({
  mode,
  onModeChange,
  onNavigate,
  onOpenIndex,
}: {
  mode: ViewMode
  onModeChange: (mode: ViewMode) => void
  onNavigate: (section: Target) => void
  onOpenIndex: () => void
}) {
  const { isAutoRotating, toggleRotation, rotationAngle, setRotationAngle } = useRotation()
  const { setTheme, resolvedTheme } = useTheme()
  const mounted = useHydrated()
  const isDark = mounted && resolvedTheme === "dark"
  const { setCursorTag, movedCount, resetAll } = useBoard()

  const [activeLevelId, setActiveLevelId] = useState("F1")
  const [rotation, setRotation] = useState(18)
  const [draggingTower, setDraggingTower] = useState(false)
  const towerDragRef = useRef({ active: false, lastX: 0, velocity: 0 })
  const animationRef = useRef<number | null>(null)

  const levelColor = useCallback(
    (level: (typeof LEVELS)[number]) => (isDark ? level.darkColor : level.color),
    [isDark]
  )

  useEffect(() => {
    setRotationAngle(rotation)
  }, [rotation, setRotationAngle])

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let previous = performance.now()
    const animate = (time: number) => {
      const delta = (time - previous) / 1000
      previous = time
      if (!towerDragRef.current.active) {
        if (Math.abs(towerDragRef.current.velocity) > 0.05) {
          towerDragRef.current.velocity *= 0.93
          setRotation((v) => (v + towerDragRef.current.velocity) % 360)
        } else if (isAutoRotating) {
          setRotation((v) => (v + delta * 5) % 360)
        }
      }
      animationRef.current = requestAnimationFrame(animate)
    }
    animationRef.current = requestAnimationFrame(animate)
    return () => {
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
    }
  }, [isAutoRotating])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!towerDragRef.current.active) return
      const dx = e.clientX - towerDragRef.current.lastX
      towerDragRef.current.lastX = e.clientX
      towerDragRef.current.velocity = dx * 0.42
      setRotation((v) => (v + dx * 0.42) % 360)
    }
    const onUp = () => {
      if (towerDragRef.current.active) {
        towerDragRef.current.active = false
        setDraggingTower(false)
        setCursorTag("")
      }
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
  }, [setCursorTag])

  const structures = useMemo(() => {
    const base: Array<{ x: number; y: number; z: number }> = []
    for (let x = -4; x <= 4; x += 1) {
      for (let y = -4; y <= 4; y += 1) {
        if (Math.abs(x) + Math.abs(y) <= 6) {
          base.push({ x, y, z: 0 })
          if (Math.abs(x) + Math.abs(y) <= 4) base.push({ x, y, z: 1 })
        }
      }
    }
    const systems: Array<{ x: number; y: number; z: number }> = []
    for (let x = -3; x <= 3; x += 1) {
      for (let y = -3; y <= 3; y += 1) {
        if (Math.abs(x) + Math.abs(y) <= 4) {
          systems.push({ x, y, z: 0 })
          if (Math.abs(x) + Math.abs(y) <= 2) systems.push({ x, y, z: 1 })
        }
      }
    }
    for (let z = 0; z < 3; z += 1) {
      systems.push({ x: -2, y: -2, z }, { x: 2, y: -2, z }, { x: -2, y: 2, z }, { x: 2, y: 2, z })
    }
    const lab: Array<{ x: number; y: number; z: number }> = []
    for (let x = -2; x <= 2; x += 1) {
      for (let y = -2; y <= 2; y += 1) {
        if (Math.abs(x) + Math.abs(y) <= 3) lab.push({ x, y, z: 0 })
      }
    }
    for (let z = 1; z < 4; z += 1) {
      for (let x = -1; x <= 1; x += 1) {
        for (let y = -1; y <= 1; y += 1) lab.push({ x, y, z })
      }
    }
    const contact: Array<{ x: number; y: number; z: number }> = []
    for (let x = -2; x <= 2; x += 1) {
      for (let y = -2; y <= 2; y += 1) {
        if (Math.abs(x) + Math.abs(y) <= 2) contact.push({ x, y, z: 0 })
      }
    }
    for (let z = 1; z < 4; z += 1) contact.push({ x: 0, y: 0, z })
    return [base, systems, lab, contact]
  }, [])

  const levelPositions = [94, 28, -36, -98]
  const activeLevel = LEVELS.find((level) => level.id === activeLevelId) ?? LEVELS[0]
  const activeIdx = LEVELS.findIndex((level) => level.id === activeLevelId)
  const overprint = HERO_OVERPRINT_WORDS[activeLevel.id] ?? HERO_OVERPRINT_WORDS.F1

  return (
    <section data-section="HERO" className="px-5 pb-10 pt-4 scroll-mt-4 md:px-10 md:pb-16 md:pt-6">
      <div className="max-w-7xl">
        {/* Masthead */}
        <div className="hero-masthead flex min-h-11 flex-wrap items-center border-b border-border font-mono text-[9px] tracking-[0.09em] text-foreground/55">
          <Link
            href="/"
            onMouseEnter={() => setCursorTag("MAIN /")}
            onMouseLeave={() => setCursorTag("")}
            className="px-3 py-2 border-r border-border text-foreground/75 hover:text-foreground"
          >
            ← MAIN SHEET
          </Link>
          <span className="px-3 py-2 font-bold text-foreground/80">{heroSectionContent.name}</span>
          <span className="hidden lg:block px-3 py-2 border-l border-border">{heroSectionContent.drawingNotes.projection}</span>

          <div className="ml-auto flex flex-wrap items-center">
            <button
              type="button"
              onClick={resetAll}
              disabled={movedCount === 0}
              onMouseEnter={() => setCursorTag("RESET")}
              onMouseLeave={() => setCursorTag("")}
              className="hidden md:inline-flex min-h-11 items-center border-l border-border px-3 hover:text-foreground disabled:opacity-35"
            >
              RESET SHEET ({movedCount}) ↺
            </button>
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              onMouseEnter={() => setCursorTag("THEME")}
              onMouseLeave={() => setCursorTag("")}
              className="min-h-11 px-3 border-l border-border inline-flex items-center hover:text-foreground"
            >
              {isDark ? "PAPER" : "BLUEPRINT"}
            </button>
            <button
              type="button"
              onClick={onOpenIndex}
              onMouseEnter={() => setCursorTag("INDEX")}
              onMouseLeave={() => setCursorTag("")}
              className="min-h-11 px-3.5 border-l border-border bg-foreground text-background inline-flex items-center font-bold hover:opacity-85"
            >
              INDEX ☰
            </button>
          </div>
        </div>

        <div className="grid lg:min-h-[700px] lg:grid-cols-[minmax(350px,0.84fr)_minmax(0,1.16fr)]">
          {/* Left Editorial Column */}
          <div className="flex flex-col justify-between gap-8 py-7 pr-0 md:py-10 lg:border-r lg:border-border lg:pr-10">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.14em]" style={{ color: levelColor(activeLevel) }}>
                {heroSectionContent.role}
              </p>
              <h1 className="mt-5 max-w-xl text-[2.6rem] font-extrabold leading-[0.9] tracking-[-0.06em] sm:text-[3.65rem] lg:text-[4.15rem]">
                <span className="block">{heroSectionContent.headlineParts[0]}</span>
                <span className="mt-2 block opacity-72">{heroSectionContent.headlineParts[1]}</span>
              </h1>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-foreground/68 md:text-[17px]">
                {heroSectionContent.support}
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate("work")}
                  onMouseEnter={() => setCursorTag("ENTER ↓")}
                  onMouseLeave={() => setCursorTag("")}
                  className="group inline-flex min-h-12 items-center gap-4 border border-foreground bg-foreground px-6 py-3 font-mono text-[10px] font-bold tracking-[0.14em] text-background transition-colors hover:bg-transparent hover:text-foreground"
                >
                  <span>VIEW SELECTED WORK</span>
                  <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-y-0.5">↓</span>
                </button>
              </div>
            </div>

            {/* Subtle Integrated Layer Control Telemetry + Clear PLAN/FIELD User Prompt */}
            <div className="mt-auto pt-8">
              <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.11em]">
                <span style={{ color: levelColor(activeLevel) }}>
                  {activeLevel.id} / {activeLevel.label}
                </span>
                <span className="text-foreground/48">{activeLevel.keynote.body}</span>
              </div>

              <div className="mt-4 border-t border-border pt-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-mono text-[9px] tracking-[0.11em] text-foreground/50">
                      DRAWING INFORMATION LAYER — SWITCH TO COMPARE INTENT VS. REALITY
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-foreground/70">
                      {heroSectionContent.modeCopy[mode]}
                    </p>
                  </div>
                  <ViewModeToggle mode={mode} onChange={onModeChange} compact />
                </div>
              </div>
            </div>
          </div>

          {/* Right Stage: Dynamic Section Overprint + Solid-Occluding Voxel Tower */}
          <div className="relative flex min-h-[540px] flex-col justify-between overflow-visible lg:min-h-0">
            <div className="flex min-h-11 items-center border-b border-border pl-4 font-mono text-[9px] tracking-[0.09em] text-foreground/50">
              <span>VOXEL INDEX / {draggingTower ? "ORBITING" : "SELECT A LEVEL OR DRAG TO ORBIT"}</span>
              <span className="ml-auto hidden sm:inline px-3">
                {activeLevel.id} / {activeLevel.label}
              </span>
              <button
                type="button"
                onClick={toggleRotation}
                onMouseEnter={() => setCursorTag(isAutoRotating ? "PAUSE" : "ROTATE")}
                onMouseLeave={() => setCursorTag("")}
                className="self-stretch min-w-11 px-3 border-l border-border inline-flex items-center gap-2 hover:text-foreground"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 48 48"
                  style={{ transform: `rotate(${rotationAngle}deg)`, transition: isAutoRotating ? "none" : "transform 0.35s ease-out" }}
                  aria-hidden="true"
                >
                  <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <polygon points="24,7 20,20 24,17 28,20" fill="currentColor" />
                  <line x1="24" y1="29" x2="24" y2="41" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <span>{isAutoRotating ? "ROTATE ON" : "ROTATE OFF"}</span>
              </button>
            </div>

            <div
              onPointerDown={(e) => {
                towerDragRef.current.active = true
                towerDragRef.current.lastX = e.clientX
                setDraggingTower(true)
                setCursorTag("ORBITING")
              }}
              onMouseEnter={() => setCursorTag("DRAG TO ORBIT")}
              onMouseLeave={() => {
                if (!towerDragRef.current.active) setCursorTag("")
              }}
              className="relative flex flex-1 cursor-grab items-center justify-center px-4 py-8 active:cursor-grabbing"
            >
              {/* Dynamic Section Overprint (WORK / APPROACH / ABOUT & BEST FIT / CONTACT) */}
              <div className="hero-dynamic-overprint" aria-hidden="true">
                <span
                  className="hero-overprint-solid"
                  style={{ transform: `translateX(${(activeIdx - 1.5) * -12}px)` }}
                >
                  {overprint.top}
                </span>
                <span
                  className="hero-overprint-stroke"
                  style={{ transform: `translateX(${(activeIdx - 1.5) * 16}px)` }}
                >
                  {overprint.bottom}
                </span>
              </div>

              <svg viewBox="-290 -220 580 440" className="relative z-10 max-h-[460px] w-full select-none" aria-label="Interactive voxel tower">
                <g opacity="0.14">
                  <line x1="-220" y1="0" x2="220" y2="0" stroke="currentColor" strokeWidth="0.6" />
                  <line x1="0" y1="-195" x2="0" y2="195" stroke="currentColor" strokeWidth="0.6" />
                  <circle cx="0" cy="0" r="175" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 8" />
                </g>

                {LEVELS.map((level, index) => {
                  const active = activeLevelId === level.id
                  const y = levelPositions[index] + (active ? -10 : 0)
                  return (
                    <g
                      key={level.id}
                      transform={`translate(0 ${y})`}
                      className="cursor-pointer"
                      onMouseEnter={() => setActiveLevelId(level.id)}
                      onClick={() => {
                        setActiveLevelId(level.id)
                        onNavigate(level.section as Target)
                      }}
                      style={{ transition: "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)" }}
                    >
                      <title>{`${level.id} / ${level.label}`}</title>
                      <rect x="-180" y="-26" width="360" height="52" fill="transparent" />
                      <g pointerEvents="none">
                        {structures[index].map((cube, cubeIndex) => (
                          <OccludingIsoCube
                            key={cubeIndex}
                            {...cube}
                            color={levelColor(level)}
                            scale={18}
                            rotation={rotation}
                            active={active}
                          />
                        ))}
                      </g>
                    </g>
                  )
                })}
              </svg>
            </div>

            {/* Focus-Mode Floor Selector: Current Selection Highlighted, Unselected Dimmed */}
            <nav aria-label="Voxel floor index" className="sheet-focus-list grid grid-cols-2 border-t border-border sm:grid-cols-4">
              {LEVELS.map((level) => {
                const active = activeLevelId === level.id
                return (
                  <button
                    key={level.id}
                    type="button"
                    data-active={active}
                    onMouseEnter={() => {
                      setActiveLevelId(level.id)
                      setCursorTag(level.id)
                    }}
                    onMouseLeave={() => setCursorTag("")}
                    onFocus={() => setActiveLevelId(level.id)}
                    onClick={() => {
                      setActiveLevelId(level.id)
                      onNavigate(level.section as Target)
                    }}
                    className={
                      "sheet-focus-item flex min-h-16 flex-col justify-center border-b border-r border-border px-4 py-3 text-left sm:border-b-0 sm:last:border-r-0 " +
                      (active ? "bg-card/80" : "bg-transparent")
                    }
                  >
                    <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.12em]">
                      <span
                        className="h-2.5 w-2.5 border"
                        style={{
                          borderColor: levelColor(level),
                          backgroundColor: active ? levelColor(level) : "transparent",
                        }}
                      />
                      <span className={active ? "font-bold text-foreground" : "text-foreground/50"}>{level.id}</span>
                    </span>
                    <span className="mt-1 font-mono text-[10px] font-bold tracking-[0.08em]">
                      {level.id === "F3" ? "ABOUT + BEST FIT" : level.label}
                    </span>
                  </button>
                )
              })}
            </nav>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ============================================================================
   F2 — APPROACH: ON-SCROLL SEQUENCE ANIMATION
   Scrolling deals & locks steps 01 → 05 in order; upon completion, the 5 steps
   shift cleanly to the left column and the unlocked Operating Loop Evidence
   window opens on the right (grid-draggable).
============================================================================ */
function ScrollApproachSection({
  mode,
  isDark,
  sectionRef,
}: {
  mode: ViewMode
  isDark: boolean
  sectionRef: React.RefObject<HTMLElement | null>
}) {
  const { setCursorTag } = useBoard()
  const runwayRef = useRef<HTMLDivElement>(null)
  const [lockedCount, setLockedCount] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [manualUnlock, setManualUnlock] = useState(false)

  const cyanAccent = isDark ? "#00D9FF" : "#0099B3"

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLockedCount(5)
      setCompleted(true)
      return
    }

    const onScroll = () => {
      if (manualUnlock) return
      const el = runwayRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const totalTravel = Math.max(1, el.offsetHeight - window.innerHeight * 0.85)
      const scrolled = Math.max(0, Math.min(totalTravel, -rect.top + window.innerHeight * 0.25))
      const progress = scrolled / totalTravel

      const count = Math.min(5, Math.floor(progress * 6.2))
      setLockedCount(count)
      setCompleted(progress >= 0.78 || count >= 5)
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener("scroll", onScroll)
  }, [manualUnlock])

  const effectiveCount = manualUnlock ? 5 : lockedCount
  const isComplete = manualUnlock || completed

  return (
    <section ref={sectionRef} data-section="APPROACH" className="px-5 py-14 scroll-mt-8 md:px-10 md:py-20">
      <div className="max-w-7xl">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="font-mono text-[9px] tracking-[0.14em] text-foreground/52">{approachContent.eyebrow}</p>
            <h2 className="mt-3 text-4xl font-extrabold tracking-[-0.055em] md:text-[3.5rem] md:leading-none">
              {approachContent.title}
            </h2>
          </div>

          <div className="flex items-center gap-3 font-mono text-[9px] tracking-[0.12em]">
            <span className="border border-border px-3 py-1.5 text-foreground/65">
              {isComplete ? "SEQUENCE LOCKED (5 / 5)" : `SCROLL TO LOCK (${effectiveCount} / 5)`}
            </span>
            {!isComplete ? (
              <button
                type="button"
                onClick={() => setManualUnlock(true)}
                onMouseEnter={() => setCursorTag("UNLOCK NOW")}
                onMouseLeave={() => setCursorTag("")}
                className="border border-foreground bg-foreground px-3 py-1.5 text-background hover:bg-transparent hover:text-foreground"
              >
                LOCK ALL →
              </button>
            ) : null}
          </div>
        </header>

        {/* Scroll Runway — sticky stage locks steps 01..05, then shifts steps left & opens evidence right */}
        <div ref={runwayRef} className="relative mt-8 lg:min-h-[155vh]">
          <div className="lg:sticky lg:top-10">
            <div
              className={
                "f2-stage-grid grid gap-8 items-start " +
                (isComplete ? "lg:grid-cols-[0.94fr_1.06fr]" : "lg:grid-cols-1")
              }
            >
              {/* 5 Steps Column — starts centered/fanned, locks sequentially on scroll, shifts left on completion */}
              <ol
                className={
                  "space-y-3 transition-all duration-500 " +
                  (isComplete ? "max-w-none" : "mx-auto w-full max-w-2xl")
                }
              >
                {approachContent.steps.map((step, index) => {
                  const locked = index < effectiveCount
                  const fanRotate = locked ? 0 : (index - 2) * 1.8
                  const fanShiftX = locked ? 0 : (index - 2) * 14

                  return (
                    <li
                      key={step.num}
                      style={{
                        transform: `translate3d(${fanShiftX}px, 0, 0) rotate(${fanRotate}deg)`,
                      }}
                      className={
                        "border px-5 py-4 transition-all duration-500 " +
                        (locked
                          ? "border-foreground/75 bg-card shadow-[5px_6px_0_color-mix(in_oklab,var(--border)_38%,transparent)] opacity-100"
                          : "border-dashed border-border bg-card/55 opacity-45")
                      }
                    >
                      <div className="flex items-center justify-between gap-3 font-mono text-[9px] tracking-[0.12em]">
                        <span className="flex items-center gap-3">
                          <span
                            className="inline-flex h-6 w-6 items-center justify-center font-bold transition-colors"
                            style={{
                              backgroundColor: locked ? cyanAccent : "transparent",
                              color: locked ? "#ffffff" : "inherit",
                              border: locked ? "none" : "1px solid var(--border)",
                            }}
                          >
                            {step.num}
                          </span>
                          <span className="font-bold tracking-[0.1em]">{step.name}</span>
                        </span>
                        <span style={{ color: locked ? cyanAccent : undefined }}>
                          {locked ? "LOCKED ✓" : "PENDING"}
                        </span>
                      </div>
                      <p className="mt-2.5 pl-9 text-[13.5px] leading-relaxed text-foreground/72">{step[mode]}</p>
                    </li>
                  )
                })}
              </ol>

              {/* Unlocked Evidence Window opens on the right once all 5 steps are locked */}
              {isComplete ? (
                <div className="f2-evidence-slide">
                  <EditablePanel
                    id="f2-unlocked-evidence"
                    label="UNLOCKED EVIDENCE / F2 OPERATING LOOP"
                    accentColor={cyanAccent}
                    cursorHint="DRAG EVIDENCE"
                  >
                    <div className="p-6">
                      <div className="flex items-center justify-between border-b border-border pb-3 font-mono text-[9px] tracking-[0.12em]">
                        <span style={{ color: cyanAccent }}>SEQUENCE VERIFIED — PLAN → FIELD SYNTHESIS</span>
                        <span className="text-foreground/50">F2 / EVIDENCE</span>
                      </div>
                      <h3 className="mt-4 text-2xl font-bold tracking-[-0.035em]">
                        Handoff Integrity Matrix
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-foreground/68">
                        Every step in the locked sequence pairs an upfront plan decision with its live field correction so ownership survives shift changes and handoffs.
                      </p>

                      <div className="mt-5 divide-y divide-border border-y border-border">
                        {approachContent.steps.map((s) => (
                          <div key={s.num} className="grid grid-cols-[36px_1fr] gap-2 py-3">
                            <span className="font-mono text-[10px] font-bold" style={{ color: cyanAccent }}>
                              {s.num}
                            </span>
                            <div className="space-y-1">
                              <p className="font-mono text-[10px] font-bold tracking-[0.09em]">{s.name}</p>
                              <p className="text-[12.5px] leading-relaxed text-foreground/62">
                                <span className="font-mono text-[9px] text-foreground/48">PLAN: </span>
                                {s.plan}
                              </p>
                              <p className="text-[12.5px] leading-relaxed text-foreground/82">
                                <span className="font-mono text-[9px]" style={{ color: cyanAccent }}>FIELD: </span>
                                {s.field}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </EditablePanel>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ============================================================================
   F3 — LAB + DYNAMIC PROFESSIONAL CONTEXT
   Hovering or selecting any Lab prototype dynamically updates the right-hand
   Professional Context panel with deeper detail about that prototype instead
   of only showing static roles.
============================================================================ */
const LAB_DETAILS: Record<
  string,
  {
    hoverTitle: string
    hoverContext: string
    matchedRoles: number[]
    focus: string
    systemsSignal: string
    evidenceBoundary: string
    relevance: string
  }
> = {
  "LAB-01": {
    hoverTitle: "Visualizing complex state transitions for operators.",
    hoverContext:
      "Miami Bridge Story reflects how I translate dense operational data into legible, interactive visual narratives—making status and sequence obvious without drowning stakeholders in raw spreadsheets.",
    matchedRoles: [2, 3],
    focus: "Interactive visual storytelling & UI state choreography",
    systemsSignal:
      "Explores how multi-state front-end interfaces communicate complex transitions clearly without burying the user in raw tables.",
    evidenceBoundary:
      "Front-end/server prototype using hard-coded and simulated values—explicitly classified as a prototype, not a live data-science deployment.",
    relevance: "Directly informs product-operations dashboards and stakeholder handoff views.",
  },
  "LAB-02": {
    hoverTitle: "Turning informal agreements into auditable state.",
    hoverContext:
      "MindChain was my earliest technical test of the exact coordination problem I solve on jobsites: eliminating 'who approved what' ambiguity by encoding rules, owners, and handoff state directly into a ledger.",
    matchedRoles: [0, 2, 3],
    focus: "Shared-accountability ledger & rule enforcement",
    systemsSignal:
      "Early Python blockchain prototype testing how explicit state transitions prevent ambiguity in multi-party agreements.",
    evidenceBoundary:
      "Legacy experiment that served as the conceptual origin later rebuilt into Truemate's Solidity contracts.",
    relevance: "Shows long-running iteration on turning informal human agreements into auditable systems.",
  },
  "LAB-03": {
    hoverTitle: "Modeling approvals, exceptions, and release gates.",
    hoverContext:
      "Magic City Bridge / Miami Yield tests how multi-party workflows handle release conditions and edge cases—the same discipline behind keeping commercial trade dependencies from stalling a schedule.",
    matchedRoles: [1, 2, 3],
    focus: "Contract workflows & interface architecture",
    systemsSignal:
      "Interface and contract explorations mapping how multi-step approvals, settlement states, and exception paths should surface to operators.",
    evidenceBoundary:
      "Concept-stage explorations with mock integrations and simulated processing; not deployed production products.",
    relevance: "Bridges operational constraint modeling with product specification and UI clarity.",
  },
}

/* ============================================================================
   MAIN PROTOTYPE PAGE
============================================================================ */
export function BeaucoupVoxelPrototype() {
  const { setTheme, resolvedTheme } = useTheme()
  const isDark = useHydrated() && resolvedTheme === "dark"

  const [mode, setMode] = useState<ViewMode>("plan")
  const [offsets, setOffsets] = useState<Record<string, Offset>>({})
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [cursorTag, setCursorTag] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null)

  /* F1 state: Morphing Floating Proof Plate right on top of F1 */
  const [openProjectId, setOpenProjectId] = useState(selectedWorkContent.projects[0].id)
  const [proofMorphed, setProofMorphed] = useState(false)
  const [compareBothPlates, setCompareBothPlates] = useState(false)

  /* F3 state: Dynamic Professional Context on hover / select */
  const [hoveredLabId, setHoveredLabId] = useState<string | null>(null)
  const [selectedLabId, setSelectedLabId] = useState<string | null>(null)

  const topZRef = useRef(12)
  const reticleRef = useRef<HTMLDivElement>(null)
  const cursorTargetRef = useRef({ x: -120, y: -120 })
  const cursorPosRef = useRef({ x: -120, y: -120 })

  const workRef = useRef<HTMLElement>(null)
  const approachRef = useRef<HTMLElement>(null)
  const labRef = useRef<HTMLElement>(null)
  const aboutRef = useRef<HTMLDivElement>(null)
  const contactRef = useRef<HTMLElement>(null)

  const refs: Record<Target, React.RefObject<HTMLElement | null>> = {
    work: workRef,
    approach: approachRef,
    lab: labRef,
    about: aboutRef,
    contact: contactRef,
  }

  const scrollTo = (target: Target) => {
    setMenuOpen(false)
    refs[target].current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const onPointerMove = (e: PointerEvent) => {
      cursorTargetRef.current = { x: e.clientX, y: e.clientY }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false)
        setProofMorphed(false)
      }
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("keydown", onKeyDown)

    let rafId = 0
    const tick = () => {
      if (!reduced) {
        cursorPosRef.current.x += (cursorTargetRef.current.x - cursorPosRef.current.x) * 0.22
        cursorPosRef.current.y += (cursorTargetRef.current.y - cursorPosRef.current.y) * 0.22
        if (reticleRef.current) {
          reticleRef.current.style.transform = `translate3d(${cursorPosRef.current.x}px, ${cursorPosRef.current.y}px, 0)`
        }
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [])

  const bringToFront = useCallback((id: string) => {
    topZRef.current += 1
    const nextZ = topZRef.current
    setOffsets((prev) => ({
      ...prev,
      [id]: { x: prev[id]?.x ?? 0, y: prev[id]?.y ?? 0, z: nextZ },
    }))
  }, [])

  const updateOffset = useCallback((id: string, x: number, y: number) => {
    setOffsets((prev) => ({
      ...prev,
      [id]: { x, y, z: prev[id]?.z ?? topZRef.current },
    }))
  }, [])

  const resetAll = useCallback(() => {
    topZRef.current = 12
    setOffsets({})
  }, [])

  const movedCount = useMemo(
    () => Object.values(offsets).filter((o) => o.x !== 0 || o.y !== 0).length,
    [offsets]
  )

  const selectedProject =
    selectedWorkContent.projects.find((p) => p.id === openProjectId) ?? selectedWorkContent.projects[0]
  const projectAccent = (project: (typeof selectedWorkContent.projects)[number]) =>
    isDark ? project.accent.dark : project.accent.light

  const activeLabId = selectedLabId ?? hoveredLabId
  const selectedLabItem = selectedLabId ? labContent.items.find((i) => i.id === selectedLabId) ?? null : null
  const selectedLabDetail = selectedLabId ? LAB_DETAILS[selectedLabId] ?? null : null
  const hoveredLabDetail = !selectedLabId && hoveredLabId ? LAB_DETAILS[hoveredLabId] ?? null : null

  const menuItems: Array<{ code: string; label: string; subtitle: string; target: Target }> = [
    { code: "F1", label: "Selected Work", subtitle: "Win the Handoff & Truemate", target: "work" },
    { code: "F2", label: "Approach", subtitle: "Five-step operating loop", target: "approach" },
    { code: "F3", label: "About + Best Fit", subtitle: "Classified prototypes & context", target: "lab" },
    { code: "F4", label: "Contact", subtitle: "Start a role or systems conversation", target: "contact" },
  ]

  return (
    <BoardContext.Provider
      value={{
        offsets,
        resetAll,
        movedCount,
        updateOffset,
        bringToFront,
        setCursorTag,
        draggingId,
        setDraggingId,
      }}
    >
      {/* Precision Architectural Reticle Cursor */}
      <div ref={reticleRef} className="sheet-reticle -ml-2.5 -mt-2.5 flex items-center gap-2">
        <div
          className={
            "flex items-center justify-center border transition-all duration-150 " +
            (cursorTag
              ? "h-7 border-foreground bg-foreground px-2.5 text-background shadow-[4px_4px_0_rgba(0,0,0,0.18)]"
              : "h-5 w-5 border-foreground/55 bg-background/25")
          }
        >
          {cursorTag ? (
            <span className="font-mono text-[8.5px] font-bold tracking-[0.14em] whitespace-nowrap">{cursorTag}</span>
          ) : (
            <span className="h-1 w-1 bg-foreground" />
          )}
        </div>
      </div>

      {/* Floating Reset Pill when any panel has been moved */}
      {movedCount > 0 ? (
        <div className="fixed bottom-5 right-5 z-50 hidden items-center gap-2 border border-foreground bg-card px-3.5 py-2 font-mono text-[9px] tracking-[0.12em] shadow-[6px_6px_0_rgba(0,0,0,0.16)] md:flex">
          <span className="text-foreground/65">{movedCount} PANEL{movedCount > 1 ? "S" : ""} ON GRID</span>
          <button
            type="button"
            onClick={resetAll}
            onMouseEnter={() => setCursorTag("RESET ALL")}
            onMouseLeave={() => setCursorTag("")}
            className="border-l border-border pl-2.5 font-bold hover:opacity-70"
          >
            RESET SHEET ↺
          </button>
        </div>
      ) : null}

      <PortfolioShell>
        {/* HERO */}
        <HeroSectionPrototype
          mode={mode}
          onModeChange={setMode}
          onNavigate={scrollTo}
          onOpenIndex={() => setMenuOpen(true)}
        />

        {/* F1: SELECTED WORK — Proof Plate Morphs Directly from Spec & Floats on Top of F1 */}
        <section ref={workRef} data-section="WORK" className="px-5 py-14 scroll-mt-8 md:px-10 md:py-24">
          <div className="max-w-7xl">
            <header className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-6">
              <div>
                <p className="font-mono text-[9px] tracking-[0.14em] text-foreground/52">{selectedWorkContent.eyebrow}</p>
                <h2 className="mt-2 text-4xl font-extrabold tracking-[-0.055em] md:text-[3.5rem] md:leading-[0.95]">
                  {selectedWorkContent.title}
                </h2>
              </div>
              <p className="max-w-md text-[14px] leading-relaxed text-foreground/65">{selectedWorkContent.intro}</p>
            </header>

            <div className="relative mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
              {/* Left Focus-Dimming Case Cards (Grid-Draggable) */}
              <div className={"sheet-focus-list space-y-6 transition-opacity duration-300 " + (proofMorphed ? "lg:opacity-35" : "opacity-100")}>
                {selectedWorkContent.projects.map((project, index) => {
                  const active = project.id === selectedProject.id
                  const accent = projectAccent(project)
                  return (
                    <div
                      key={project.id}
                      data-active={active}
                      className="sheet-focus-item"
                      style={{
                        marginLeft: index === 1 ? "min(4%, 20px)" : "0px",
                        width: index === 1 ? "calc(100% - min(4%, 20px))" : "100%",
                      }}
                    >
                      <EditablePanel
                        id={`work-${project.id}`}
                        label={`${project.id} / ${project.lane}`}
                        accentColor={accent}
                        cursorHint="DRAG ON GRID"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenProjectId(project.id)}
                          className="block w-full p-6 text-left transition-colors hover:bg-secondary/20"
                        >
                          <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] tracking-[0.1em]">
                            <span className="font-bold" style={{ color: accent }}>{project.id}</span>
                            <span className="text-foreground/52">{project.classification}</span>
                            <span className="ml-auto font-bold" style={{ color: accent }}>
                              {active ? "SELECTED ●" : "SELECT →"}
                            </span>
                          </div>
                          <h3 className="mt-3 text-2xl font-bold tracking-[-0.04em] md:text-3xl">{project.title}</h3>
                          <p className="mt-1.5 font-mono text-[9px] tracking-[0.06em] text-foreground/52">{project.role}</p>
                          <p className="mt-3 text-[14px] leading-relaxed text-foreground/68">{project.summary}</p>
                        </button>
                      </EditablePanel>
                    </div>
                  )
                })}
              </div>

              {/* Right Spec Inspector (Morphs into the Floating Proof Plate over F1) */}
              <div className={proofMorphed ? "lg:opacity-0 lg:pointer-events-none" : ""}>
                <EditablePanel
                  id="work-inspector"
                  label={`${selectedProject.id} / ${mode.toUpperCase()} SPEC`}
                  accentColor={projectAccent(selectedProject)}
                  cursorHint="DRAG SPEC"
                  className="lg:sticky lg:top-8"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between border-b border-border pb-4 font-mono text-[9px] tracking-[0.12em]">
                      <span className="font-bold" style={{ color: projectAccent(selectedProject) }}>
                        {selectedProject.title.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setMode(mode === "plan" ? "field" : "plan")}
                        onMouseEnter={() => setCursorTag("FLIP MODE")}
                        onMouseLeave={() => setCursorTag("")}
                        className="border border-border px-2.5 py-1 hover:border-foreground"
                      >
                        FLIP TO {mode === "plan" ? "FIELD" : "PLAN"} ⇄
                      </button>
                    </div>

                    <h3 className="mt-5 text-xl font-bold leading-snug tracking-[-0.03em]">
                      {selectedProject[mode].headline}
                    </h3>

                    <dl className="mt-5 divide-y divide-border border-y border-border">
                      {selectedProject[mode].items.map(([label, value]) => (
                        <div key={label} className="py-3">
                          <dt className="font-mono text-[9px] font-bold tracking-[0.12em] text-foreground/50">{label}</dt>
                          <dd className="mt-1 text-[13px] leading-relaxed text-foreground/78">{value}</dd>
                        </div>
                      ))}
                    </dl>

                    {/* Clear, Unmistakable Proof Plate Morph CTA */}
                    <div className="mt-6">
                      <p className="font-mono text-[9px] tracking-[0.1em] text-foreground/52">
                        SCHEMATIC PROOF — EXPANDS DIRECTLY OVER F1
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setProofMorphed(true)
                          setCompareBothPlates(false)
                        }}
                        onMouseEnter={() => setCursorTag("MORPH TO PROOF")}
                        onMouseLeave={() => setCursorTag("")}
                        className="mt-2.5 inline-flex min-h-12 w-full items-center justify-between border border-foreground bg-foreground px-4 py-3 font-mono text-[10px] font-bold tracking-[0.12em] text-background transition-colors hover:bg-transparent hover:text-foreground"
                      >
                        <span>INSPECT {selectedProject.id} PROOF PLATE</span>
                        <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  </div>
                </EditablePanel>
              </div>

              {/* Morphed Floating Proof Plate Overlay sitting directly on top of F1 */}
              {proofMorphed ? (
                <div className="proof-morph-surface lg:absolute lg:inset-x-4 lg:top-0 z-30">
                  <EditablePanel
                    id="work-morphed-proof"
                    label={`PROOF PLATE / ${selectedProject.id} — MORPHED FROM ${mode.toUpperCase()} SPEC`}
                    accentColor={projectAccent(selectedProject)}
                    cursorHint="DRAG PROOF PLATE"
                    className="shadow-[14px_16px_0_color-mix(in_oklab,var(--foreground)_16%,transparent)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-3.5 font-mono text-[9.5px] tracking-[0.12em]">
                      <div className="flex items-center gap-3">
                        <span className="font-bold" style={{ color: projectAccent(selectedProject) }}>
                          {selectedProject.id} / {selectedProject.title.toUpperCase()}
                        </span>
                        <span className="hidden sm:inline text-foreground/50">
                          {compareBothPlates ? "SIDE-BY-SIDE COMPARE" : "FLOATING PROOF OVERLAY"}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCompareBothPlates((v) => !v)}
                          className={
                            "border px-3 py-1.5 uppercase transition-colors " +
                            (compareBothPlates
                              ? "border-foreground bg-foreground text-background font-bold"
                              : "border-border hover:border-foreground")
                          }
                        >
                          {compareBothPlates ? "SINGLE PLATE" : "COMPARE BOTH PLATES"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setProofMorphed(false)}
                          onMouseEnter={() => setCursorTag("RETURN TO SPEC")}
                          onMouseLeave={() => setCursorTag("")}
                          className="border border-foreground px-3 py-1.5 font-bold hover:bg-foreground hover:text-background"
                        >
                          ← RETURN TO SPEC
                        </button>
                      </div>
                    </div>

                    <div className="max-h-[640px] overflow-y-auto bg-secondary/30 p-4 sm:p-6">
                      <div className={compareBothPlates ? "grid gap-6 xl:grid-cols-2" : ""}>
                        {compareBothPlates ? (
                          <>
                            <div className="border border-border bg-card p-2">
                              <FieldSequencePlate />
                            </div>
                            <div className="border border-border bg-card p-2">
                              <TechnicalArchitecturePlate />
                            </div>
                          </>
                        ) : (
                          <div className="border border-border bg-card p-2">
                            {selectedProject.id === "WTH-01" ? <FieldSequencePlate /> : <TechnicalArchitecturePlate />}
                          </div>
                        )}
                      </div>
                    </div>
                  </EditablePanel>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* F2: APPROACH — On-Scroll Lock Animation -> 5 Steps Shift Left + Unlocked Evidence Opens Right */}
        <ScrollApproachSection mode={mode} isDark={isDark} sectionRef={approachRef} />

        {/* F3: LAB + DYNAMIC PROFESSIONAL CONTEXT (Updates on Prototype Hover/Select) */}
        <section ref={labRef} data-section="LAB" className="px-5 py-14 scroll-mt-8 md:px-10 md:py-24">
          <div className="max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-2">
              <EditablePanel
                id="f3-lab"
                label={`${labContent.eyebrow} / HOVER OR SELECT FOR CONTEXT`}
                accentColor={isDark ? "#A855F7" : "#2D9B6E"}
                cursorHint="DRAG LAB"
              >
                <div className="p-6 md:p-10">
                  <p className="font-mono text-[9px] tracking-[0.14em] text-foreground/52">{labContent.eyebrow}</p>
                  <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.05em] md:text-4xl">{labContent.title}</h2>
                  <p className="mt-2 font-mono text-[9px] tracking-[0.1em] text-foreground/48">
                    HOVER OR CLICK ANY PROTOTYPE TO INSPECT ITS CONTEXT →
                  </p>

                  <div className="sheet-focus-list mt-6 divide-y divide-border border-t border-border">
                    {labContent.items.map((item) => {
                      const isSelected = selectedLabId === item.id
                      const isActive = activeLabId === null ? true : activeLabId === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-active={isActive}
                          onMouseEnter={() => {
                            setHoveredLabId(item.id)
                            setCursorTag(`INSPECT ${item.id}`)
                          }}
                          onMouseLeave={() => {
                            setHoveredLabId(null)
                            setCursorTag("")
                          }}
                          onClick={() => setSelectedLabId((prev) => (prev === item.id ? null : item.id))}
                          className={
                            "sheet-focus-item block w-full py-5 text-left transition-colors " +
                            (isSelected ? "bg-secondary/35 px-3 -mx-3" : "")
                          }
                        >
                          <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.1em]">
                            <span className="font-bold" style={{ color: isDark ? "#A855F7" : "#2D9B6E" }}>
                              {item.id} {isSelected ? "● PINNED" : ""}
                            </span>
                            <span className="text-foreground/50">{item.classification}</span>
                          </div>
                          <h3 className="mt-2 text-xl font-bold tracking-[-0.03em]">{item.title}</h3>
                          <p className="mt-2 text-[14px] leading-relaxed text-foreground/68">{item.description}</p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </EditablePanel>

              {/* Dynamic Right Context Panel:
                  - Hover: updates Professional Context text & highlights matching roles
                  - Click/Select: morphs into the full Prototype Context Brief */}
              <div ref={aboutRef}>
                <EditablePanel
                  id="f3-context"
                  label={
                    selectedLabItem
                      ? `PROTOTYPE CONTEXT / ${selectedLabItem.id}`
                      : hoveredLabId
                        ? `PROFESSIONAL CONTEXT / LINKED TO ${hoveredLabId}`
                        : "ABOUT / PROFESSIONAL CONTEXT + BEST FIT"
                  }
                  accentColor={selectedLabItem || hoveredLabId ? (isDark ? "#A855F7" : "#2D9B6E") : undefined}
                  cursorHint="DRAG CONTEXT"
                  className="h-full"
                >
                  {selectedLabItem && selectedLabDetail ? (
                    <div key={`selected-${selectedLabItem.id}`} className="proof-morph-surface flex h-full flex-col justify-between p-6 md:p-10">
                      <div>
                        <div className="flex items-center justify-between gap-3 font-mono text-[9px] tracking-[0.14em]">
                          <span className="font-bold" style={{ color: isDark ? "#A855F7" : "#2D9B6E" }}>
                            {selectedLabItem.id} / {selectedLabItem.classification}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedLabId(null)}
                            onMouseEnter={() => setCursorTag("RETURN")}
                            onMouseLeave={() => setCursorTag("")}
                            className="border border-foreground px-2.5 py-1 text-foreground hover:bg-foreground hover:text-background"
                          >
                            ← PROFESSIONAL CONTEXT
                          </button>
                        </div>

                        <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.05em] md:text-4xl">
                          {selectedLabItem.title}
                        </h2>
                        <p className="mt-4 text-[15px] leading-relaxed text-foreground/72">{selectedLabItem.description}</p>

                        <dl className="mt-7 divide-y divide-border border-y border-border">
                          <div className="py-3.5">
                            <dt className="font-mono text-[9px] font-bold tracking-[0.12em] text-foreground/50">
                              PRIMARY FOCUS
                            </dt>
                            <dd className="mt-1 text-[14px] text-foreground/82">{selectedLabDetail.focus}</dd>
                          </div>
                          <div className="py-3.5">
                            <dt className="font-mono text-[9px] font-bold tracking-[0.12em] text-foreground/50">
                              SYSTEMS SIGNAL
                            </dt>
                            <dd className="mt-1 text-[13.5px] leading-relaxed text-foreground/72">
                              {selectedLabDetail.systemsSignal}
                            </dd>
                          </div>
                          <div className="py-3.5">
                            <dt className="font-mono text-[9px] font-bold tracking-[0.12em] text-foreground/50">
                              EVIDENCE BOUNDARY
                            </dt>
                            <dd className="mt-1 text-[13.5px] leading-relaxed text-foreground/72">
                              {selectedLabDetail.evidenceBoundary}
                            </dd>
                          </div>
                          <div className="py-3.5">
                            <dt className="font-mono text-[9px] font-bold tracking-[0.12em] text-foreground/50">
                              ROLE RELEVANCE
                            </dt>
                            <dd className="mt-1 text-[13.5px] leading-relaxed text-foreground/72">
                              {selectedLabDetail.relevance}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <p className="mt-8 font-mono text-[9.5px] tracking-[0.06em] text-foreground/48">
                        {aboutContent.note}
                      </p>
                    </div>
                  ) : (
                    <div key={hoveredLabId ?? "about-default"} className="f3-context-swap flex h-full flex-col justify-between p-6 md:p-10">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.14em]">
                          <span className="text-foreground/52">
                            {hoveredLabId ? `CONTEXT THROUGH ${hoveredLabId}` : aboutContent.eyebrow}
                          </span>
                          {hoveredLabId ? (
                            <span className="font-bold" style={{ color: isDark ? "#A855F7" : "#2D9B6E" }}>
                              CLICK TO MORPH TO BRIEF →
                            </span>
                          ) : null}
                        </div>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.05em] md:text-4xl">
                          {hoveredLabDetail ? hoveredLabDetail.hoverTitle : aboutContent.title}
                        </h2>
                        <p className="mt-5 text-[15.5px] leading-relaxed text-foreground/70">
                          {hoveredLabDetail ? hoveredLabDetail.hoverContext : aboutContent.body}
                        </p>

                        <div className="mt-8 border-t border-border pt-6">
                          <p className="font-mono text-[9px] tracking-[0.12em] text-foreground/52">BEST FIT / HIGHEST-LEVERAGE ROLES</p>
                          <ul className="mt-4 space-y-2.5 text-[15px] font-medium">
                            {aboutContent.fit.map((role, idx) => {
                              const highlighted = hoveredLabDetail ? hoveredLabDetail.matchedRoles.includes(idx) : true
                              return (
                                <li
                                  key={role}
                                  className="flex items-center gap-3 transition-opacity duration-200"
                                  style={{ opacity: highlighted ? 1 : 0.34 }}
                                >
                                  <span
                                    className="h-1.5 w-1.5"
                                    style={{ backgroundColor: isDark ? "#A855F7" : "#2D9B6E" }}
                                  />
                                  <span>{role}</span>
                                </li>
                              )
                            })}
                          </ul>
                        </div>
                      </div>

                      <p className="mt-10 border-t border-border pt-4 font-mono text-[9.5px] leading-relaxed tracking-[0.06em] text-foreground/52">
                        {aboutContent.note}
                      </p>
                    </div>
                  )}
                </EditablePanel>
              </div>
            </div>
          </div>
        </section>

        {/* F4: MODERN, HIGH-CONVICTION CONTACT & ARCHITECTURAL CLOSING FOOTER */}
        <section ref={contactRef} data-section="CONTACT" className="px-5 pb-12 pt-10 scroll-mt-8 md:px-10 md:pb-16">
          <div className="max-w-7xl">
            <EditablePanel
              id="f4-contact"
              label="F4 / START A CONVERSATION"
              accentColor={isDark ? "#FFD93D" : "#C9A227"}
              cursorHint="DRAG CONTACT"
            >
              <div className="p-6 md:p-12">
                <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-foreground/55">
                      {contactSectionContent.floorLabel} / {contactSectionContent.generalNotes.label}
                    </p>
                    <h2 className="mt-4 text-4xl font-extrabold leading-[0.9] tracking-[-0.06em] sm:text-5xl md:text-[4rem]">
                      Bring me the work that needs an owner.
                    </h2>
                    <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-foreground/70">
                      {contactSectionContent.generalNotes.body}
                    </p>

                    {/* Prominent Dual CTAs */}
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <a
                        href={contactSectionContent.primaryContact.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={() => setCursorTag("MESSAGE ↗")}
                        onMouseLeave={() => setCursorTag("")}
                        className="inline-flex min-h-13 items-center gap-4 border border-foreground bg-foreground px-7 py-3.5 font-mono text-[11px] font-bold tracking-[0.14em] text-background transition-colors hover:bg-transparent hover:text-foreground"
                      >
                        <span>START A CONVERSATION ON LINKEDIN</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                      <a
                        href={portfolioActions.substack.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={() => setCursorTag("READ NOTES ↗")}
                        onMouseLeave={() => setCursorTag("")}
                        className="inline-flex min-h-13 items-center gap-3 border border-border px-6 py-3.5 font-mono text-[11px] tracking-[0.14em] hover:border-foreground"
                      >
                        READ FIELD NOTES ON SUBSTACK ↗
                      </a>
                    </div>
                  </div>

                  {/* Conversation Starters / Why Reach Out */}
                  <div className="border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <p className="font-mono text-[9px] font-bold tracking-[0.14em] text-foreground/50">
                      WHERE I CREATE IMMEDIATE LEVERAGE
                    </p>
                    <ul className="mt-4 divide-y divide-border border-y border-border font-mono text-[10px]">
                      <li className="py-3">
                        <span className="font-bold text-foreground">01 / FIELD LEADERSHIP</span>
                        <p className="mt-1 font-sans text-[13px] text-foreground/65">
                          Commercial builds & TI handoffs where trade sequencing and ownership cannot slip.
                        </p>
                      </li>
                      <li className="py-3">
                        <span className="font-bold text-foreground">02 / CONTECH & PRODUCT OPS</span>
                        <p className="mt-1 font-sans text-[13px] text-foreground/65">
                          Translating messy jobsite constraints into workflows teams actually adopt.
                        </p>
                      </li>
                      <li className="py-3">
                        <span className="font-bold text-foreground">03 / SYSTEMS IMPLEMENTATION</span>
                        <p className="mt-1 font-sans text-[13px] text-foreground/65">
                          Building repeatable operating cadences so delivery doesn&apos;t depend on heroics.
                        </p>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </EditablePanel>

            {/* Seamless Full-Bleed Atmospheric Footer (Cetus / Afloat cadence + Bayer Dithered Voxel Assembly) */}
            <DitheredVoxelFooter
              isDark={isDark}
              mode={mode}
              movedCount={movedCount}
              onToggleMode={() => setMode(mode === "plan" ? "field" : "plan")}
              onToggleTheme={() => setTheme(isDark ? "light" : "dark")}
              onResetGrid={resetAll}
              onNavigate={scrollTo}
              onHoverTag={setCursorTag}
            />
          </div>
        </section>
      </PortfolioShell>

      {/* Pure-Ink Full-Screen Drawing Index Overlay */}
      {menuOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Drawing Index"
          className="sheet-index-overlay fixed inset-0 z-50 flex flex-col justify-between bg-[#0d1017] p-6 text-[#f2eee6] sm:p-10 md:p-14"
        >
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-white/55">
            <span>DRAWING INDEX / {heroSectionContent.name}</span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="min-h-10 border border-white/25 px-4 text-white hover:bg-white hover:text-black"
            >
              CLOSE ×
            </button>
          </div>

          <nav aria-label="Full screen section index" className="my-auto py-8">
            <ul className="space-y-3 md:space-y-4">
              {menuItems.map((item) => {
                const isDimmed = hoveredMenu !== null && hoveredMenu !== item.code
                return (
                  <li key={item.code}>
                    <button
                      type="button"
                      onMouseEnter={() => {
                        setHoveredMenu(item.code)
                        setCursorTag("GO")
                      }}
                      onMouseLeave={() => {
                        setHoveredMenu(null)
                        setCursorTag("")
                      }}
                      onClick={() => scrollTo(item.target)}
                      className={
                        "group flex w-full flex-wrap items-baseline gap-4 text-left transition-all duration-200 md:gap-8 " +
                        (isDimmed ? "opacity-25" : "opacity-100")
                      }
                    >
                      <span className="w-12 font-mono text-xs tracking-[0.16em] text-[#ff4d8d]">{item.code}</span>
                      <span className="text-4xl font-bold tracking-[-0.05em] transition-transform duration-200 group-hover:translate-x-2 sm:text-6xl">
                        {item.label}
                      </span>
                      <span className="ml-auto hidden font-mono text-xs tracking-[0.1em] text-white/50 lg:inline">
                        {item.subtitle}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 font-mono text-[10px] tracking-[0.14em] text-white/50">
            <button
              type="button"
              onClick={() => setMode(mode === "plan" ? "field" : "plan")}
              className="border border-white/25 px-3 py-1.5 text-white hover:bg-white hover:text-black"
            >
              LAYER: {mode.toUpperCase()} ⇄
            </button>
            <div className="flex items-center gap-6">
              <a href={portfolioActions.linkedin.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                LINKEDIN ↗
              </a>
              <a href={portfolioActions.substack.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                SUBSTACK ↗
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </BoardContext.Provider>
  )
}
