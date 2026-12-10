"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useTheme } from "next-themes"
import { useHydrated } from "@/hooks/use-hydrated"
import { heroSectionContent, portfolioActions, type ViewMode } from "@/lib/site-content"
import { ViewModeToggle } from "@/components/view-mode-toggle"
import { useRotation } from "@/components/portfolio-shell"

const LEVELS = heroSectionContent.drawingLevels

type HeroTarget = "work" | "approach" | "lab" | "about" | "contact"

interface HeroSectionProps {
  mode: ViewMode
  onModeChange: (mode: ViewMode) => void
  onNavigate: (section: HeroTarget) => void
}

const isoProject = (x: number, y: number, z: number, scale: number, rotation: number) => {
  const radians = (rotation * Math.PI) / 180
  const rotatedX = x * Math.cos(radians) - y * Math.sin(radians)
  const rotatedY = x * Math.sin(radians) + y * Math.cos(radians)

  return {
    sx: (rotatedX - rotatedY) * scale * 0.866,
    sy: (rotatedX + rotatedY) * scale * 0.5 - z * scale,
  }
}

function IsoCube({ x, y, z, color, scale, rotation, active }: {
  x: number
  y: number
  z: number
  color: string
  scale: number
  rotation: number
  active: boolean
}) {
  const vertices = [
    isoProject(x, y, z, scale, rotation),
    isoProject(x + 1, y, z, scale, rotation),
    isoProject(x + 1, y + 1, z, scale, rotation),
    isoProject(x, y + 1, z, scale, rotation),
    isoProject(x, y, z + 1, scale, rotation),
    isoProject(x + 1, y, z + 1, scale, rotation),
    isoProject(x + 1, y + 1, z + 1, scale, rotation),
    isoProject(x, y + 1, z + 1, scale, rotation),
  ]
  const strokeWidth = active ? 1.65 : 0.9

  return (
    <g opacity={active ? 1 : 0.68}>
      <polygon points={`${vertices[4].sx},${vertices[4].sy} ${vertices[5].sx},${vertices[5].sy} ${vertices[6].sx},${vertices[6].sy} ${vertices[7].sx},${vertices[7].sy}`} fill={active ? color : "none"} fillOpacity={active ? 0.09 : 0} stroke={color} strokeWidth={strokeWidth} />
      <polygon points={`${vertices[0].sx},${vertices[0].sy} ${vertices[3].sx},${vertices[3].sy} ${vertices[7].sx},${vertices[7].sy} ${vertices[4].sx},${vertices[4].sy}`} fill={active ? color : "none"} fillOpacity={active ? 0.025 : 0} stroke={color} strokeWidth={strokeWidth * 0.62} />
      <polygon points={`${vertices[1].sx},${vertices[1].sy} ${vertices[5].sx},${vertices[5].sy} ${vertices[6].sx},${vertices[6].sy} ${vertices[2].sx},${vertices[2].sy}`} fill={active ? color : "none"} fillOpacity={active ? 0.018 : 0} stroke={color} strokeWidth={strokeWidth * 0.46} />
      <line x1={vertices[0].sx} y1={vertices[0].sy} x2={vertices[4].sx} y2={vertices[4].sy} stroke={color} strokeWidth={strokeWidth} />
    </g>
  )
}

export function HeroSection({ mode, onModeChange, onNavigate }: HeroSectionProps) {
  const { isAutoRotating, toggleRotation, rotationAngle, setRotationAngle } = useRotation()
  const { setTheme, resolvedTheme } = useTheme()
  const mounted = useHydrated()
  const isDark = mounted && resolvedTheme === "dark"
  const [activeLevelId, setActiveLevelId] = useState("F1")
  const [rotation, setRotation] = useState(0)
  const animationRef = useRef<number | null>(null)

  const levelColor = useCallback((level: (typeof LEVELS)[number]) => (
    isDark ? level.darkColor : level.color
  ), [isDark])

  useEffect(() => {
    setRotationAngle(rotation)
  }, [rotation, setRotationAngle])

  useEffect(() => {
    if (!isAutoRotating || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let previous = performance.now()

    const animate = (time: number) => {
      const delta = (time - previous) / 1000
      previous = time
      setRotation((value) => (value + delta * 4) % 360)
      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)
    return () => {
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
    }
  }, [isAutoRotating])

  const structures = useMemo(() => {
    const base: Array<{ x: number; y: number; z: number }> = []
    for (let x = -5; x <= 5; x += 1) {
      for (let y = -5; y <= 5; y += 1) {
        if (Math.abs(x) + Math.abs(y) <= 7) {
          base.push({ x, y, z: 0 })
          if (Math.abs(x) + Math.abs(y) <= 5) base.push({ x, y, z: 1 })
        }
      }
    }

    const systems: Array<{ x: number; y: number; z: number }> = []
    for (let x = -4; x <= 4; x += 1) {
      for (let y = -4; y <= 4; y += 1) {
        if (Math.abs(x) + Math.abs(y) <= 5) {
          systems.push({ x, y, z: 0 })
          if (Math.abs(x) + Math.abs(y) <= 3) systems.push({ x, y, z: 1 })
        }
      }
    }
    for (let z = 0; z < 3; z += 1) {
      systems.push({ x: -3, y: -3, z }, { x: 3, y: -3, z }, { x: -3, y: 3, z }, { x: 3, y: 3, z })
    }

    const lab: Array<{ x: number; y: number; z: number }> = []
    for (let x = -3; x <= 3; x += 1) {
      for (let y = -3; y <= 3; y += 1) {
        if (Math.abs(x) + Math.abs(y) <= 4) lab.push({ x, y, z: 0 })
      }
    }
    for (let z = 0; z < 4; z += 1) {
      for (let x = -1; x <= 1; x += 1) {
        for (let y = -1; y <= 1; y += 1) lab.push({ x, y, z })
      }
    }

    const contact: Array<{ x: number; y: number; z: number }> = []
    for (let x = -2; x <= 2; x += 1) {
      for (let y = -2; y <= 2; y += 1) {
        if (Math.abs(x) + Math.abs(y) <= 3) contact.push({ x, y, z: 0 })
      }
    }
    for (let z = 1; z < 5; z += 1) contact.push({ x: 0, y: 0, z })

    return [base, systems, lab, contact]
  }, [])

  const levelPositions = [92, 28, -36, -100]
  const activeLevel = LEVELS.find((level) => level.id === activeLevelId) ?? LEVELS[0]

  const activateAndNavigate = (index: number) => {
    const level = LEVELS[index]
    setActiveLevelId(level.id)
    onNavigate(level.section as HeroTarget)
  }

  return (
    <section data-section="HERO" className="px-5 pb-10 pt-4 scroll-mt-4 md:px-10 md:pb-16 md:pt-6">
      <div className="max-w-7xl">
        <div className="hero-masthead flex min-h-11 flex-wrap items-center border-b border-border font-mono text-[9px] tracking-[0.09em] text-foreground/52">
          <span className="hidden sm:block px-3 py-2 border-r border-border">{heroSectionContent.drawingNotes.projection}</span>
          <span className="px-3 py-2 font-bold text-foreground/70">{heroSectionContent.name}</span>
          <span className="px-3 py-2 ml-auto hidden sm:block">{heroSectionContent.drawingNotes.drawingNumber}</span>
          <a href={portfolioActions.linkedin.href} target="_blank" rel="noopener noreferrer" className="px-3 py-2 border-l border-border min-h-11 inline-flex items-center hover:text-foreground">LINKEDIN ↗</a>
          <a href={portfolioActions.substack.href} target="_blank" rel="noopener noreferrer" className="px-3 py-2 border-l border-border min-h-11 inline-flex items-center hover:text-foreground">NOTES ↗</a>
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="min-h-11 px-3 border-l border-border inline-flex items-center gap-2 hover:text-foreground touch-manipulation"
          >
            {isDark ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" /></svg>
            )}
            <span>THEME</span>
          </button>
        </div>

        <div className="grid lg:min-h-[730px] lg:grid-cols-[minmax(360px,0.82fr)_minmax(0,1.18fr)]">
          <div className="flex flex-col p-5 md:p-8 lg:border-r lg:border-border lg:p-10">
            <p className="font-mono text-[10px] tracking-[0.1em] text-pink-700 dark:text-pink-300">{heroSectionContent.role}</p>
            <h1 className="mt-5 max-w-xl text-[2.55rem] leading-[0.93] tracking-[-0.065em] sm:text-[3.7rem] lg:text-[4.05rem]">
              <span className="block">{heroSectionContent.headlineParts[0]}</span>
              <span className="mt-2 block">{heroSectionContent.headlineParts[1]}</span>
            </h1>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-foreground/70 md:text-[17px]">
              {heroSectionContent.support}
            </p>
            <button
              type="button"
              onClick={() => onNavigate("work")}
              className="group mt-7 inline-flex min-h-11 w-fit items-center gap-4 border-b border-foreground/45 font-mono text-[9px] tracking-[0.12em] transition-colors hover:border-pink-700 hover:text-pink-700 dark:hover:border-pink-300 dark:hover:text-pink-300"
            >
              VIEW SELECTED WORK
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-y-0.5">↓</span>
            </button>

            <div className="mt-auto pt-10">
              <p className="mb-5 font-mono text-[10px] tracking-[0.09em] text-foreground/64">SELECT A LEVEL TO OPEN THE DRAWING → <span className="text-pink-700 dark:text-pink-300">F1 / SELECTED WORK</span></p>
              <div className="border-t border-border pt-4 flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.1em] text-foreground/48">DRAWING INFORMATION LAYER</p>
                  <p className="mt-2 font-mono text-[10px] leading-relaxed text-foreground/62">{heroSectionContent.modeCopy[mode]}</p>
                </div>
                <ViewModeToggle mode={mode} onChange={onModeChange} compact />
              </div>
            </div>
          </div>

          <div className="relative min-h-[620px] overflow-hidden lg:min-h-0">
            <div className="absolute inset-x-0 top-0 flex min-h-11 items-center border-b border-border pl-4 font-mono text-[9px] tracking-[0.09em] text-foreground/50">
              <span>VOXEL INDEX / FOUR OPERATING LAYERS</span>
              <span className="ml-auto hidden sm:inline px-3">{activeLevel.id} / {activeLevel.label}</span>
              <button
                type="button"
                onClick={toggleRotation}
                aria-pressed={isAutoRotating}
                aria-label={isAutoRotating ? "Pause tower rotation" : "Resume tower rotation"}
                title={isAutoRotating ? "Pause tower rotation" : "Resume tower rotation"}
                className="self-stretch min-w-11 px-3 border-l border-border inline-flex items-center gap-2 hover:text-foreground touch-manipulation"
              >
                <svg width="15" height="15" viewBox="0 0 48 48" style={{ transform: `rotate(${rotationAngle}deg)`, transition: isAutoRotating ? "none" : "transform 0.35s ease-out" }} aria-hidden="true">
                  <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <polygon points="24,7 20,20 24,17 28,20" fill="currentColor" />
                  <line x1="24" y1="29" x2="24" y2="41" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <span>{isAutoRotating ? "ROTATE ON" : "ROTATE OFF"}</span>
              </button>
            </div>

            <div className="absolute inset-x-0 bottom-40 top-10 flex translate-x-[4%] translate-y-[3%] items-center justify-center px-1 sm:bottom-20 sm:px-4">
              <div className="hero-name-overprint" aria-hidden="true">
                <span>BRANDON</span>
                <span>BARTLETT</span>
              </div>
              <svg viewBox="-300 -240 600 480" className="relative w-full max-h-full" aria-label="Interactive voxel tower">
                <g opacity="0.12">
                  <line x1="-230" y1="0" x2="230" y2="0" stroke="currentColor" strokeWidth="0.5" />
                  <line x1="0" y1="-205" x2="0" y2="205" stroke="currentColor" strokeWidth="0.5" />
                  <circle cx="0" cy="0" r="185" fill="none" stroke="currentColor" strokeWidth="0.4" strokeDasharray="2 8" />
                </g>
                <g pointerEvents="none" aria-hidden="true">
                  <path
                    key={activeLevel.id}
                    className="hero-signal-line"
                    d="M-255 168 L255 -168"
                    pathLength="1"
                    fill="none"
                    stroke={levelColor(activeLevel)}
                    strokeWidth="5"
                    opacity="0.38"
                  />
                </g>
                {LEVELS.map((level, index) => {
                  const active = activeLevelId === level.id
                  const y = levelPositions[index] + (active ? -8 : 0)
                  return (
                    <g
                      key={level.id}
                      transform={`translate(0 ${y})`}
                      className="cursor-pointer"
                      onMouseEnter={() => setActiveLevelId(level.id)}
                      onClick={() => activateAndNavigate(index)}
                      style={{ transition: "transform 220ms ease" }}
                    >
                      <title>{`${level.id} / ${level.label}`}</title>
                      <rect x="-180" y="-23" width="360" height="46" fill="transparent" />
                      <g pointerEvents="none">
                        {structures[index].map((cube, cubeIndex) => (
                          <IsoCube key={cubeIndex} {...cube} color={levelColor(level)} scale={18} rotation={rotation} active={active} />
                        ))}
                      </g>
                    </g>
                  )
                })}
              </svg>
            </div>

            <nav aria-label="Drawing index" className="absolute inset-x-0 bottom-0 grid grid-cols-2 border-t border-border bg-background sm:grid-cols-4">
              {LEVELS.map((level, index) => {
                const active = activeLevelId === level.id
                return (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => activateAndNavigate(index)}
                    onMouseEnter={() => setActiveLevelId(level.id)}
                    onFocus={() => setActiveLevelId(level.id)}
                    aria-current={active ? "location" : undefined}
                    className="group min-h-[72px] border-b border-r border-border px-3 py-3 text-left hover:bg-secondary/35 focus-visible:bg-secondary/35 sm:border-b-0 sm:last:border-r-0"
                  >
                    <span className="flex items-center gap-3">
                      <span className="h-2.5 w-2.5 border" style={{ borderColor: levelColor(level), backgroundColor: active ? levelColor(level) : "transparent" }} />
                      <span className="font-mono text-[9px] tracking-[0.1em] text-foreground/48">{level.id}</span>
                      <strong className="font-mono text-[10px] tracking-[0.08em] font-normal">{level.label}</strong>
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
