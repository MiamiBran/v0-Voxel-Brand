"use client"

import { useEffect, useRef, useState } from "react"
import { contactSectionContent, heroSectionContent, portfolioActions, type ViewMode } from "@/lib/site-content"

type FooterTarget = "work" | "approach" | "lab" | "about" | "contact"
type InspectionStatus = "PASSED" | "PARTIAL" | "PENDING" | "FAILED"

const INSPECTION_STATUSES: InspectionStatus[] = ["PASSED", "PARTIAL", "PENDING", "FAILED"]

function getHighlighterRgba(status: InspectionStatus, isDark: boolean) {
  if (status === "PASSED") {
    return isDark ? "rgba(116, 255, 168, 0.25)" : "rgba(228, 245, 54, 0.54)"
  }
  if (status === "PARTIAL") {
    return isDark ? "rgba(255, 217, 61, 0.26)" : "rgba(255, 204, 51, 0.52)"
  }
  if (status === "PENDING") {
    return isDark ? "rgba(0, 217, 255, 0.24)" : "rgba(72, 204, 232, 0.42)"
  }
  return isDark ? "rgba(255, 77, 141, 0.28)" : "rgba(242, 76, 114, 0.40)"
}

function getInspectorPenColor(status: InspectionStatus, isDark: boolean) {
  if (status === "FAILED") {
    return isDark ? "#ff8cb5" : "#8f1936"
  }
  return isDark ? "#e6f0ff" : "#152544"
}

function formatInspectionDate(date: Date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0")
  const dd = String(date.getDate()).padStart(2, "0")
  const yy = String(date.getFullYear()).slice(-2)
  return `${mm}/${dd}/${yy}`
}

/* Draw a beveled chisel-tip highlighter stroke directly over the dithered sheet */
function drawChiselHighlighter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  progress: number,
  slantRad: number,
  fillStyle: string,
  isDark: boolean
) {
  const w = width * easeOutCubic(progress)
  if (w <= 2) return

  const bevel = height * 0.34
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(slantRad)
  ctx.globalCompositeOperation = isDark ? "screen" : "multiply"
  ctx.fillStyle = fillStyle

  ctx.beginPath()
  ctx.moveTo(bevel, 0)
  ctx.lineTo(w + bevel, 0)
  ctx.lineTo(w, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()

  /* Subtle chisel ink pooling at the start edge */
  ctx.globalAlpha = 0.28
  ctx.beginPath()
  ctx.moveTo(bevel, 0)
  ctx.lineTo(bevel + Math.min(7, w), 0)
  ctx.lineTo(Math.min(7, w), height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()

  ctx.restore()
}

interface DitheredVoxelFooterProps {
  isDark: boolean
  mode: ViewMode
  movedCount: number
  onToggleMode: () => void
  onToggleTheme: () => void
  onResetGrid: () => void
  onNavigate: (target: FooterTarget) => void
  onHoverTag?: (tag: string) => void
}

/* 4x4 Bayer ordered dithering matrix scaled to [0..255] */
const BAYER_4X4 = [
  [0, 128, 32, 160],
  [192, 64, 224, 96],
  [48, 176, 16, 144],
  [240, 112, 208, 80],
]

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3)
}

function easeInOutCubic(t: number) {
  const x = clamp(t, 0, 1)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

/* Draw a detailed lugged off-road construction tire */
function drawWheel(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, angle: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)

  /* Outer rubber tire */
  ctx.fillStyle = "#141414"
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()

  /* Tire tread lugs */
  const lugs = 12
  ctx.fillStyle = "#080808"
  for (let i = 0; i < lugs; i += 1) {
    const a = (i / lugs) * Math.PI * 2
    ctx.save()
    ctx.rotate(a)
    ctx.fillRect(-1.8, -r - 1.2, 3.6, 2.8)
    ctx.restore()
  }

  /* Sidewall highlight ring */
  ctx.strokeStyle = "#5a5a5a"
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2)
  ctx.stroke()

  /* Steel rim */
  ctx.fillStyle = "#a8a8a8"
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2)
  ctx.fill()

  /* Hub & lug nuts */
  ctx.fillStyle = "#222222"
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2)
  ctx.fill()

  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2
    ctx.fillRect(Math.cos(a) * r * 0.36 - 0.9, Math.sin(a) * r * 0.36 - 0.9, 1.8, 1.8)
  }

  ctx.restore()
}

/* Draw a neatly banded palletized material bundle */
function drawMaterialBundle(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, highlighted: boolean) {
  ctx.save()
  ctx.translate(x, y)

  /* Wooden pallet base */
  ctx.fillStyle = "#3a3a3a"
  ctx.fillRect(0, h - 4, w, 4)
  ctx.fillStyle = "#181818"
  ctx.fillRect(2, h - 2, 5, 2)
  ctx.fillRect(w * 0.5 - 2.5, h - 2, 5, 2)
  ctx.fillRect(w - 7, h - 2, 5, 2)

  /* Stacked material layers */
  const bodyH = h - 4
  const grad = ctx.createLinearGradient(0, 0, 0, bodyH)
  grad.addColorStop(0, highlighted ? "#9e9e9e" : "#8a8a8a")
  grad.addColorStop(0.55, "#5c5c5c")
  grad.addColorStop(1, "#303030")
  ctx.fillStyle = grad
  ctx.fillRect(1, 0, w - 2, bodyH)

  /* Horizontal material course lines */
  ctx.strokeStyle = "#222222"
  ctx.lineWidth = 1
  for (let ly = 4; ly < bodyH; ly += 4) {
    ctx.beginPath()
    ctx.moveTo(1, ly)
    ctx.lineTo(w - 1, ly)
    ctx.stroke()
  }

  /* Crisp steel strapping bands */
  ctx.fillStyle = "#0e0e0e"
  ctx.fillRect(Math.round(w * 0.24), 0, 2, bodyH)
  ctx.fillRect(Math.round(w * 0.74), 0, 2, bodyH)

  /* Top rim highlight & crisp border */
  ctx.strokeStyle = "#121212"
  ctx.lineWidth = 1.2
  ctx.strokeRect(0.5, 0.5, w - 1, bodyH)

  ctx.restore()
}

export function DitheredVoxelFooter({
  isDark,
  mode,
  movedCount,
  onToggleMode,
  onToggleTheme,
  onResetGrid,
  onNavigate,
  onHoverTag,
}: DitheredVoxelFooterProps) {
  const footerRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [seated, setSeated] = useState(false)
  const [inspectionStatus, setInspectionStatus] = useState<InspectionStatus>("PASSED")
  const [signoffKey, setSignoffKey] = useState(0)
  const [inspectionDate, setInspectionDate] = useState("")

  const pointerRef = useRef({ nx: 0.5, ny: 0.65, active: false })
  const scrollTargetRef = useRef(0)
  const smoothProgressRef = useRef(0)
  const replayStateRef = useRef<{ active: boolean; progress: number }>({ active: false, progress: 0 })
  const pulseRef = useRef(0)
  const highlightProgressRef = useRef(0)
  const seatedStateRef = useRef(false)
  const inspectionStatusRef = useRef<InspectionStatus>("PASSED")

  useEffect(() => {
    setInspectionDate(formatInspectionDate(new Date()))
  }, [])

  useEffect(() => {
    inspectionStatusRef.current = inspectionStatus
  }, [inspectionStatus])

  const triggerReplay = () => {
    replayStateRef.current = { active: true, progress: 0 }
    smoothProgressRef.current = 0
    pulseRef.current = 0
    highlightProgressRef.current = 0
    seatedStateRef.current = false
    setSeated(false)
    setSignoffKey((k) => k + 1)
  }

  /* Track scroll progress smoothly as the footer enters the viewport */
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) {
      scrollTargetRef.current = 1
      smoothProgressRef.current = 1
      seatedStateRef.current = true
      setSeated(true)
      return
    }

    const updateScrollTarget = () => {
      const el = footerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 900
      /* 0 when footer top enters bottom of viewport, 1 when footer settles comfortably in view */
      const start = vh * 0.96
      const end = Math.min(vh * 0.28, vh - rect.height * 0.72)
      const raw = (start - rect.top) / Math.max(120, start - end)
      scrollTargetRef.current = clamp(raw, 0, 1)
    }

    window.addEventListener("scroll", updateScrollTarget, { passive: true })
    window.addEventListener("resize", updateScrollTarget, { passive: true })
    updateScrollTarget()
    return () => {
      window.removeEventListener("scroll", updateScrollTarget)
      window.removeEventListener("resize", updateScrollTarget)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    /* Crisp Bayer-dithered logical canvas (high mechanical detail + unmistakable pixel stipple) */
    const W = 640
    const H = 300
    canvas.width = W
    canvas.height = H

    /* Offscreen grayscale scene canvas */
    const sceneCanvas = document.createElement("canvas")
    sceneCanvas.width = W
    sceneCanvas.height = H
    const sctx = sceneCanvas.getContext("2d", { willReadFrequently: true })
    if (!sctx) return

    let rafId = 0
    let lastTime = performance.now()

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      const tSec = now * 0.001

      /* Determine active delivery progress: replay override OR scroll-scrubbed target */
      if (!reducedMotion) {
        if (replayStateRef.current.active) {
          replayStateRef.current.progress = Math.min(1, replayStateRef.current.progress + dt * 0.28)
          smoothProgressRef.current = replayStateRef.current.progress
          if (replayStateRef.current.progress >= 1) {
            replayStateRef.current.active = false
          }
        } else {
          const target = scrollTargetRef.current
          smoothProgressRef.current += (target - smoothProgressRef.current) * Math.min(1, dt * 7.5)
        }
        pulseRef.current = Math.max(0, pulseRef.current - dt * 0.85)
      } else {
        smoothProgressRef.current = 1
      }

      const p = clamp(smoothProgressRef.current, 0, 1)
      const isSeatedNow = p >= 0.96
      if (isSeatedNow && !seatedStateRef.current) {
        seatedStateRef.current = true
        setSeated(true)
        pulseRef.current = 1
      } else if (!isSeatedNow && seatedStateRef.current && p < 0.88) {
        seatedStateRef.current = false
        setSeated(false)
        highlightProgressRef.current = 0
      }

      if (isSeatedNow) {
        highlightProgressRef.current = reducedMotion ? 1 : Math.min(1, highlightProgressRef.current + dt * 1.55)
      } else if (p < 0.88) {
        highlightProgressRef.current = Math.max(0, highlightProgressRef.current - dt * 3.5)
      }

      /* =====================================================================
         1. DRAW HIGH-DETAIL GRAYSCALE CONSTRUCTION SCENE TO OFFSCREEN CANVAS
            Luminance convention: 255 = pure paper sky, 0 = deepest ink
      ===================================================================== */
      const groundY = 258
      const skyGrad = sctx.createLinearGradient(0, 0, 0, H)
      skyGrad.addColorStop(0, "#ffffff")
      skyGrad.addColorStop(0.58, "#f5f5f5")
      skyGrad.addColorStop(0.84, "#e2e2e2")
      skyGrad.addColorStop(1, "#cccccc")
      sctx.fillStyle = skyGrad
      sctx.fillRect(0, 0, W, H)

      /* Constant subtle ambient sky stipple clouds drifting right -> left */
      if (!reducedMotion) {
        sctx.fillStyle = "rgba(185, 185, 185, 0.28)"
        for (let i = 0; i < 4; i += 1) {
          const cx = ((W + 160 - ((tSec * (5 + i * 1.4) + i * 190) % (W + 260))) + W + 260) % (W + 260) - 80
          const cy = 54 + i * 22
          sctx.beginPath()
          sctx.ellipse(cx, cy, 46 + i * 10, 8 + (i % 2) * 3, 0, 0, Math.PI * 2)
          sctx.fill()
        }
      }

      /* Distant low architectural silhouettes (left & far right horizon) */
      sctx.fillStyle = "#dadada"
      sctx.fillRect(28, groundY - 46, 74, 46)
      sctx.fillRect(108, groundY - 62, 54, 62)
      sctx.fillRect(558, groundY - 38, 62, 38)
      sctx.strokeStyle = "#b2b2b2"
      sctx.lineWidth = 1
      for (let bx = 36; bx < 156; bx += 12) {
        sctx.beginPath()
        sctx.moveTo(bx, groundY - 62)
        sctx.lineTo(bx, groundY)
        sctx.stroke()
      }

      /* =====================================================================
         2. RISING STEEL-AND-CONCRETE BUILDING FRAME (Right-Center Background)
      ===================================================================== */
      const bldgX = 372
      const bldgW = 178
      const floorH = 26
      const floors = 4
      const bldgTop = groundY - floorH * floors

      /* Interior shaded structural volume */
      const bldgGrad = sctx.createLinearGradient(bldgX, bldgTop, bldgX + bldgW, groundY)
      bldgGrad.addColorStop(0, "#d4d4d4")
      bldgGrad.addColorStop(0.5, "#b0b0b0")
      bldgGrad.addColorStop(1, "#8c8c8c")
      sctx.fillStyle = bldgGrad
      sctx.fillRect(bldgX, bldgTop, bldgW, floorH * floors)

      /* Concrete floor slabs & dark soffit shadows */
      for (let f = 0; f <= floors; f += 1) {
        const fy = groundY - f * floorH
        sctx.fillStyle = "#2b2b2b"
        sctx.fillRect(bldgX - 3, fy - 4, bldgW + 6, 4)
        sctx.fillStyle = "#686868"
        sctx.fillRect(bldgX, fy, bldgW, 3)
      }

      /* Vertical structural columns + rebar stubs at roof */
      const cols = 6
      for (let c = 0; c <= cols; c += 1) {
        const cx = bldgX + (c / cols) * bldgW
        sctx.fillStyle = "#242424"
        sctx.fillRect(cx - 2.5, bldgTop - 2, 5, floorH * floors + 2)
        /* Exposed rebar dowels on top deck */
        sctx.strokeStyle = "#333333"
        sctx.lineWidth = 1
        sctx.beginPath()
        sctx.moveTo(cx - 1.5, bldgTop - 2)
        sctx.lineTo(cx - 1.5, bldgTop - 11)
        sctx.moveTo(cx + 1.5, bldgTop - 2)
        sctx.lineTo(cx + 1.5, bldgTop - 11)
        sctx.stroke()
      }

      /* Diagonal steel cross-bracing & scaffolding on right side */
      sctx.strokeStyle = "#404040"
      sctx.lineWidth = 1
      for (let f = 0; f < floors; f += 1) {
        const fy = groundY - (f + 1) * floorH
        const bayW = bldgW / cols
        /* Bracing in bay 2 */
        sctx.beginPath()
        sctx.moveTo(bldgX + bayW, fy)
        sctx.lineTo(bldgX + bayW * 2, fy + floorH)
        sctx.moveTo(bldgX + bayW * 2, fy)
        sctx.lineTo(bldgX + bayW, fy + floorH)
        sctx.stroke()

        /* Safety guardrail cables on each floor */
        sctx.strokeStyle = "#5c5c5c"
        sctx.beginPath()
        sctx.moveTo(bldgX, fy + floorH - 9)
        sctx.lineTo(bldgX + bldgW, fy + floorH - 9)
        sctx.stroke()
        sctx.strokeStyle = "#404040"
      }

      /* Side scaffolding tower on right edge of building */
      const scafX = bldgX + bldgW + 4
      sctx.strokeStyle = "#3a3a3a"
      sctx.lineWidth = 1
      sctx.strokeRect(scafX, bldgTop + 14, 18, floorH * floors - 14)
      for (let sy = bldgTop + 14; sy < groundY; sy += 16) {
        sctx.beginPath()
        sctx.moveTo(scafX, sy)
        sctx.lineTo(scafX + 18, sy + 16)
        sctx.moveTo(scafX + 18, sy)
        sctx.lineTo(scafX, sy + 16)
        sctx.stroke()
      }

      /* =====================================================================
         3. TOWER CRANE — COUNTER-ROTATING (Right -> Left as scroll progresses,
            plus constant subtle idle slew breathing & I-beam pendulum sway)
      ===================================================================== */
      const craneX = 356
      const craneTopY = 58
      const mastW = 14

      /* Vertical crane lattice mast */
      sctx.fillStyle = "#e8e8e8"
      sctx.fillRect(craneX - mastW / 2, craneTopY + 14, mastW, groundY - (craneTopY + 14))
      sctx.strokeStyle = "#1a1a1a"
      sctx.lineWidth = 1.6
      sctx.strokeRect(craneX - mastW / 2, craneTopY + 14, mastW, groundY - (craneTopY + 14))

      sctx.lineWidth = 1
      for (let my = craneTopY + 18; my < groundY - 10; my += 14) {
        sctx.beginPath()
        sctx.moveTo(craneX - mastW / 2, my)
        sctx.lineTo(craneX + mastW / 2, my + 14)
        sctx.moveTo(craneX + mastW / 2, my)
        sctx.lineTo(craneX - mastW / 2, my + 14)
        sctx.moveTo(craneX - mastW / 2, my)
        sctx.lineTo(craneX + mastW / 2, my)
        sctx.stroke()
      }

      /* Operator cab below slewing ring */
      sctx.fillStyle = "#2b2b2b"
      sctx.fillRect(craneX - 13, craneTopY + 26, 11, 14)
      sctx.fillStyle = "#d6d6d6"
      sctx.fillRect(craneX - 11, craneTopY + 28, 6, 7)

      /*
         Counter-rotation kinematics (2.5D yaw projection):
         - At scroll p = 0: jib points right (+1.0) over the building.
         - As scroll p -> 1 (while telehandler drives LEFT -> RIGHT),
           crane smoothly slews in the OPPOSITE direction (right -> left, yaw: +0.92 -> -0.82)
         - Once stopped, subtle continuous ambient counter-trim oscillation keeps it alive.
      */
      const idleCraneBreath = reducedMotion ? 0 : Math.sin(tSec * 0.55) * 0.065
      const slewAngle = (0.95 - easeInOutCubic(p) * 1.68) + idleCraneBreath
      const jibDir = Math.cos((1 - slewAngle) * 0.72) // smoothly sweeps from right (+1) toward left (-0.78)
      const jibLen = 158 * jibDir
      const counterLen = -56 * jibDir
      const jibY = craneTopY + 18
      const apexY = craneTopY - 12

      /* Crane apex tower & guy cables */
      sctx.strokeStyle = "#161616"
      sctx.lineWidth = 1.6
      sctx.beginPath()
      sctx.moveTo(craneX - mastW / 2, jibY)
      sctx.lineTo(craneX, apexY)
      sctx.lineTo(craneX + mastW / 2, jibY)
      sctx.stroke()

      /* Pendant suspension cables */
      sctx.lineWidth = 1
      sctx.beginPath()
      sctx.moveTo(craneX, apexY)
      sctx.lineTo(craneX + jibLen * 0.78, jibY - 3)
      sctx.moveTo(craneX, apexY)
      sctx.lineTo(craneX + counterLen * 0.88, jibY - 2)
      sctx.stroke()

      /* Main lattice jib + counter-jib */
      const jibStartX = craneX + counterLen
      const jibEndX = craneX + jibLen
      const leftJib = Math.min(jibStartX, jibEndX)
      const rightJib = Math.max(jibStartX, jibEndX)

      sctx.fillStyle = "rgba(235,235,235,0.65)"
      sctx.fillRect(leftJib, jibY - 6, rightJib - leftJib, 9)
      sctx.strokeStyle = "#161616"
      sctx.lineWidth = 1.5
      sctx.beginPath()
      sctx.moveTo(leftJib, jibY - 6)
      sctx.lineTo(rightJib, jibY - 6)
      sctx.moveTo(leftJib, jibY + 3)
      sctx.lineTo(rightJib, jibY + 3)
      sctx.stroke()

      /* Jib lattice diagonals */
      sctx.lineWidth = 0.9
      const jibStep = 10
      for (let jx = leftJib; jx < rightJib - jibStep; jx += jibStep) {
        sctx.beginPath()
        sctx.moveTo(jx, jibY + 3)
        sctx.lineTo(jx + jibStep * 0.5, jibY - 6)
        sctx.lineTo(jx + jibStep, jibY + 3)
        sctx.stroke()
      }

      /* Concrete counterweight blocks at counter-jib tip */
      const cwX = craneX + counterLen * 0.86
      sctx.fillStyle = "#262626"
      sctx.fillRect(cwX - 9, jibY - 3, 18, 13)
      sctx.strokeStyle = "#909090"
      sctx.lineWidth = 1
      sctx.beginPath()
      sctx.moveTo(cwX - 3, jibY - 3)
      sctx.lineTo(cwX - 3, jibY + 10)
      sctx.moveTo(cwX + 3, jibY - 3)
      sctx.lineTo(cwX + 3, jibY + 10)
      sctx.stroke()

      /* Trolley + Hoist Cable + Suspended Steel I-Beam with continuous ambient pendulum sway */
      const trolleyFrac = 0.62 + Math.sin(tSec * 0.35) * 0.025
      const trolleyX = craneX + jibLen * trolleyFrac
      const trolleyY = jibY + 3
      const cableLen = 36 + easeInOutCubic(p) * 18
      const pendulumSway = reducedMotion ? 0 : Math.sin(tSec * 1.15) * 3.8 + Math.sin(tSec * 0.42) * 1.6
      const hookX = trolleyX + pendulumSway
      const hookY = trolleyY + cableLen

      /* Trolley carriage */
      sctx.fillStyle = "#181818"
      sctx.fillRect(trolleyX - 5, trolleyY - 1, 10, 5)

      /* Twin hoist cables */
      sctx.strokeStyle = "#222222"
      sctx.lineWidth = 1
      sctx.beginPath()
      sctx.moveTo(trolleyX - 2, trolleyY + 4)
      sctx.lineTo(hookX - 1.5, hookY)
      sctx.moveTo(trolleyX + 2, trolleyY + 4)
      sctx.lineTo(hookX + 1.5, hookY)
      sctx.stroke()

      /* Hook block & rigging slings */
      sctx.fillStyle = "#161616"
      sctx.fillRect(hookX - 3, hookY, 6, 6)
      const beamY = hookY + 15
      const beamHalfW = Math.max(14, 24 * Math.abs(jibDir) + 8)
      sctx.strokeStyle = "#2a2a2a"
      sctx.beginPath()
      sctx.moveTo(hookX, hookY + 6)
      sctx.lineTo(hookX - beamHalfW * 0.65, beamY)
      sctx.moveTo(hookX, hookY + 6)
      sctx.lineTo(hookX + beamHalfW * 0.65, beamY)
      sctx.stroke()

      /* Suspended steel I-beam */
      sctx.save()
      sctx.translate(hookX, beamY)
      sctx.rotate(pendulumSway * 0.012)
      sctx.fillStyle = "#1b1b1b"
      sctx.fillRect(-beamHalfW, 0, beamHalfW * 2, 2.5)
      sctx.fillStyle = "#5c5c5c"
      sctx.fillRect(-beamHalfW + 1, 2.5, beamHalfW * 2 - 2, 3)
      sctx.fillStyle = "#1b1b1b"
      sctx.fillRect(-beamHalfW, 5.5, beamHalfW * 2, 2.5)
      sctx.restore()

      /* =====================================================================
         4. SITE PERIMETER FENCE, JERSEY BARRIERS & TARGET STAGING BAY
      ===================================================================== */
      /* Perimeter fence line */
      const fenceTop = groundY - 26
      sctx.strokeStyle = "#767676"
      sctx.lineWidth = 1
      sctx.beginPath()
      sctx.moveTo(10, fenceTop)
      sctx.lineTo(W - 10, fenceTop)
      sctx.stroke()

      for (let fx = 16; fx < W - 12; fx += 24) {
        sctx.beginPath()
        sctx.moveTo(fx, fenceTop)
        sctx.lineTo(fx, groundY - 6)
        sctx.stroke()
      }

      /* Concrete Jersey barriers along perimeter */
      sctx.fillStyle = "#989898"
      sctx.strokeStyle = "#383838"
      sctx.lineWidth = 1
      for (let bx = 14; bx < 130; bx += 28) {
        sctx.fillRect(bx, groundY - 10, 24, 10)
        sctx.strokeRect(bx, groundY - 10, 24, 10)
      }
      for (let bx = 510; bx < W - 26; bx += 28) {
        sctx.fillRect(bx, groundY - 10, 24, 10)
        sctx.strokeRect(bx, groundY - 10, 24, 10)
      }

      /* Target Staging Bay (Right-Center: where the left->right load lands!) */
      const targetSlotX = 296
      const targetBaseY = groundY - 18
      /* Base dunnage & already-staged lower material course */
      drawMaterialBundle(sctx, targetSlotX - 4, targetBaseY, 64, 18, false)
      /* Adjacent completed material stack to the right */
      drawMaterialBundle(sctx, 434, groundY - 18, 48, 18, false)
      drawMaterialBundle(sctx, 438, groundY - 34, 42, 16, false)

      /* Target alignment guide ticks above the staging pad (visible while approaching) */
      if (p < 0.97) {
        sctx.strokeStyle = "#4c4c4c"
        sctx.setLineDash([2, 3])
        sctx.strokeRect(targetSlotX + 2, targetBaseY - 22, 52, 20)
        sctx.setLineDash([])
      }

      /* =====================================================================
         5. SITE WORKER / SPOTTER (Guiding the load into the exact slot)
      ===================================================================== */
      const workerX = 382
      const workerY = groundY
      const armWave = reducedMotion
        ? 0
        : isSeatedNow
          ? Math.sin(tSec * 1.4) * 0.08 // calm thumbs-up / settled posture
          : Math.sin(tSec * 4.2) * 0.24 // active guiding hand signal

      sctx.save()
      sctx.translate(workerX, workerY)
      /* Legs & work boots */
      sctx.fillStyle = "#222222"
      sctx.fillRect(-5, -16, 4, 16)
      sctx.fillRect(2, -16, 4, 16)
      /* High-vis torso */
      sctx.fillStyle = "#5c5c5c"
      sctx.fillRect(-6, -32, 13, 16)
      /* Reflective vest stripes */
      sctx.fillStyle = "#e8e8e8"
      sctx.fillRect(-6, -24, 13, 2)
      sctx.fillRect(-6, -19, 13, 2)
      /* Guiding left arm pointing toward staging bay */
      sctx.save()
      sctx.translate(-5, -30)
      sctx.rotate(-0.75 + armWave)
      sctx.fillStyle = "#2b2b2b"
      sctx.fillRect(-11, -1.5, 11, 3.2)
      sctx.restore()
      /* Right arm at side */
      sctx.fillStyle = "#2b2b2b"
      sctx.fillRect(7, -30, 3, 11)
      /* Head & hard hat */
      sctx.fillStyle = "#3a3a3a"
      sctx.beginPath()
      sctx.arc(0.5, -36, 3.6, 0, Math.PI * 2)
      sctx.fill()
      sctx.fillStyle = "#d8d8d8"
      sctx.beginPath()
      sctx.arc(0.5, -37.5, 4.6, Math.PI, 0)
      sctx.fill()
      sctx.fillStyle = "#181818"
      sctx.fillRect(-5.5, -37.8, 12, 1.5)
      sctx.restore()

      /* =====================================================================
         6. FOREGROUND TELEHANDLER / FORKLIFT + BANDED BUNDLE
            Scroll-scrubbed Left -> Right delivery + constant subtle idle motion
      ===================================================================== */
      const driveT = easeOutCubic(clamp(p / 0.62, 0, 1))
      const lowerT = easeInOutCubic(clamp((p - 0.56) / 0.4, 0, 1))
      const idleEngine = reducedMotion ? 0 : Math.sin(tSec * 14) * 0.35
      const idleBoomSettle = reducedMotion ? 0 : Math.sin(tSec * 1.8) * 0.45

      /* Telehandler travels smoothly from left side (x=42) to staging position (x=176) */
      const machineX = 42 + driveT * 134
      const wheelRot = driveT * Math.PI * 4.4
      const chassisY = groundY - 26 + idleEngine

      /* Soft ground shadow beneath telehandler */
      sctx.fillStyle = "rgba(35, 35, 35, 0.32)"
      sctx.beginPath()
      sctx.ellipse(machineX + 46, groundY + 1, 56, 5, 0, 0, Math.PI * 2)
      sctx.fill()

      /* Subtle drifting engine exhaust wisps (continuous ambient life) */
      if (!reducedMotion) {
        for (let e = 0; e < 3; e += 1) {
          const phase = (tSec * 0.55 + e * 0.33) % 1
          const ex = machineX + 12 - phase * 18
          const ey = chassisY - 12 - phase * 22
          const er = 2.5 + phase * 6
          sctx.fillStyle = `rgba(130, 130, 130, ${(1 - phase) * 0.35})`
          sctx.beginPath()
          sctx.arc(ex, ey, er, 0, Math.PI * 2)
          sctx.fill()
        }
      }

      /* Telehandler main chassis & engine cowling */
      const bodyGrad = sctx.createLinearGradient(machineX, chassisY - 14, machineX, chassisY + 14)
      bodyGrad.addColorStop(0, "#7c7c7c")
      bodyGrad.addColorStop(0.6, "#464646")
      bodyGrad.addColorStop(1, "#222222")
      sctx.fillStyle = bodyGrad
      sctx.beginPath()
      sctx.moveTo(machineX, chassisY + 12)
      sctx.lineTo(machineX + 4, chassisY - 6)
      sctx.lineTo(machineX + 26, chassisY - 10)
      sctx.lineTo(machineX + 78, chassisY - 8)
      sctx.lineTo(machineX + 94, chassisY + 2)
      sctx.lineTo(machineX + 94, chassisY + 12)
      sctx.closePath()
      sctx.fill()
      sctx.strokeStyle = "#101010"
      sctx.lineWidth = 1.4
      sctx.stroke()

      /* Engine louver vents & exhaust stack */
      sctx.fillStyle = "#161616"
      sctx.fillRect(machineX + 10, chassisY - 14, 3, 8)
      for (let v = 0; v < 4; v += 1) {
        sctx.fillRect(machineX + 12, chassisY - 4 + v * 3.2, 14, 1.4)
      }

      /* Operator cab with glass & silhouette */
      sctx.fillStyle = "#323232"
      sctx.beginPath()
      sctx.moveTo(machineX + 34, chassisY - 8)
      sctx.lineTo(machineX + 40, chassisY - 30)
      sctx.lineTo(machineX + 66, chassisY - 30)
      sctx.lineTo(machineX + 72, chassisY - 8)
      sctx.closePath()
      sctx.fill()
      sctx.strokeStyle = "#101010"
      sctx.stroke()

      /* Cab window glass */
      sctx.fillStyle = "#dcdcdc"
      sctx.beginPath()
      sctx.moveTo(machineX + 39, chassisY - 10)
      sctx.lineTo(machineX + 43, chassisY - 26)
      sctx.lineTo(machineX + 63, chassisY - 26)
      sctx.lineTo(machineX + 67, chassisY - 10)
      sctx.closePath()
      sctx.fill()
      /* Operator silhouette inside cab */
      sctx.fillStyle = "#262626"
      sctx.beginPath()
      sctx.arc(machineX + 54, chassisY - 20, 3.2, 0, Math.PI * 2)
      sctx.fill()
      sctx.fillRect(machineX + 49, chassisY - 17, 9, 7)

      /* Telescopic Boom + Hydraulic Lift Cylinder */
      const boomPivotX = machineX + 20
      const boomPivotY = chassisY - 10
      /* Boom starts raised while driving, then lowers and extends smoothly onto targetSlotX */
      const boomAngle = (-0.42 + lowerT * 0.34) + idleBoomSettle * 0.005
      const boomLen = 78 + lowerT * 26
      const boomTipX = boomPivotX + Math.cos(boomAngle) * boomLen
      const boomTipY = boomPivotY + Math.sin(boomAngle) * boomLen

      /* Hydraulic lift piston underneath boom */
      const cylBaseX = machineX + 50
      const cylBaseY = chassisY - 2
      const cylMidX = boomPivotX + Math.cos(boomAngle) * 52
      const cylMidY = boomPivotY + Math.sin(boomAngle) * 52
      sctx.strokeStyle = "#202020"
      sctx.lineWidth = 4.2
      sctx.beginPath()
      sctx.moveTo(cylBaseX, cylBaseY)
      sctx.lineTo((cylBaseX + cylMidX) * 0.5, (cylBaseY + cylMidY) * 0.5)
      sctx.stroke()
      sctx.strokeStyle = "#b0b0b0"
      sctx.lineWidth = 2.2
      sctx.beginPath()
      sctx.moveTo((cylBaseX + cylMidX) * 0.5, (cylBaseY + cylMidY) * 0.5)
      sctx.lineTo(cylMidX, cylMidY)
      sctx.stroke()

      /* Outer boom sleeve + inner telescoping section */
      sctx.save()
      sctx.translate(boomPivotX, boomPivotY)
      sctx.rotate(boomAngle)
      sctx.fillStyle = "#525252"
      sctx.fillRect(0, -5, 64, 10)
      sctx.strokeStyle = "#121212"
      sctx.lineWidth = 1.4
      sctx.strokeRect(0, -5, 64, 10)
      /* Inner extending boom */
      sctx.fillStyle = "#8a8a8a"
      sctx.fillRect(62, -3.5, boomLen - 62, 7)
      sctx.strokeRect(62, -3.5, boomLen - 62, 7)
      /* Pivot pin */
      sctx.fillStyle = "#111111"
      sctx.beginPath()
      sctx.arc(4, 0, 2.5, 0, Math.PI * 2)
      sctx.fill()
      sctx.restore()

      /* Fork carriage & steel forks */
      const forkX = boomTipX
      const forkY = boomTipY + 12
      sctx.fillStyle = "#1c1c1c"
      sctx.fillRect(forkX - 3, boomTipY - 6, 5, 22)
      /* Horizontal forks */
      sctx.fillRect(forkX, forkY + 2, 46, 3.2)

      /* Banded Material Bundle — smoothly hands off from forks into exact target slot! */
      const bundleOnForkX = forkX + 2
      const bundleOnForkY = forkY - 19
      const bundleTargetX = targetSlotX + 2
      const bundleTargetY = targetBaseY - 21
      const seatBlend = easeOutCubic(clamp((p - 0.82) / 0.16, 0, 1))
      const bundleX = bundleOnForkX + (bundleTargetX - bundleOnForkX) * seatBlend
      const bundleY = bundleOnForkY + (bundleTargetY - bundleOnForkY) * seatBlend
      drawMaterialBundle(sctx, bundleX, bundleY, 52, 21, true)

      /* Front & Rear Heavy Lugged Tires */
      drawWheel(sctx, machineX + 19, groundY - 15, 15, wheelRot)
      drawWheel(sctx, machineX + 75, groundY - 15, 15, wheelRot)

      /* Traffic cones for jobsite realism */
      const drawCone = (cx: number) => {
        sctx.fillStyle = "#363636"
        sctx.beginPath()
        sctx.moveTo(cx - 5, groundY)
        sctx.lineTo(cx - 1.5, groundY - 11)
        sctx.lineTo(cx + 1.5, groundY - 11)
        sctx.lineTo(cx + 5, groundY)
        sctx.closePath()
        sctx.fill()
        sctx.fillStyle = "#efefef"
        sctx.fillRect(cx - 2.6, groundY - 7, 5.2, 2)
      }
      drawCone(146)
      drawCone(420)

      /* Architectural Ground Line & Drafting Datum Baseline Ticks */
      sctx.strokeStyle = "#181818"
      sctx.lineWidth = 1.4
      sctx.beginPath()
      sctx.moveTo(12, groundY)
      sctx.lineTo(W - 12, groundY)
      sctx.stroke()

      sctx.strokeStyle = "#484848"
      sctx.lineWidth = 1
      for (let gx = 20; gx <= W - 20; gx += 20) {
        const major = gx % 100 === 0
        sctx.beginPath()
        sctx.moveTo(gx, groundY)
        sctx.lineTo(gx, groundY + (major ? 10 : 5))
        sctx.stroke()
      }

      /* =====================================================================
         7. APPLY REAL-TIME 4x4 BAYER ORDERED DITHERING + THEME PALETTE
      ===================================================================== */
      const src = sctx.getImageData(0, 0, W, H).data
      const outImg = ctx.createImageData(W, H)
      const out = outImg.data

      const bgColor = isDark ? [15, 22, 36] : [238, 234, 226]
      const inkColor = isDark ? [226, 234, 248] : [24, 28, 35]
      const cyanColor = isDark ? [0, 217, 255] : [0, 153, 179]
      const accentColor = isDark ? [255, 77, 141] : [194, 75, 117]

      const lightX = pointerRef.current.active ? pointerRef.current.nx * W : W * 0.45
      const lightY = pointerRef.current.active ? pointerRef.current.ny * H : H * 0.55
      const pulseCenterX = targetSlotX + 28
      const pulseCenterY = targetBaseY - 8
      const pulseRadius = (1 - pulseRef.current) * 145
      const beaconOn = !reducedMotion && Math.sin(tSec * 3.2) > 0.35

      for (let py = 0; py < H; py += 1) {
        const bayerRow = BAYER_4X4[py & 3]
        for (let px = 0; px < W; px += 1) {
          const idx = (py * W + px) * 4
          const lum = src[idx] // grayscale 0 (ink) .. 255 (paper)
          const threshold = bayerRow[px & 3]

          /* Subtle cursor halo brightening/emphasis */
          const distLight = Math.hypot(px - lightX, py - lightY)
          const halo = pointerRef.current.active ? Math.max(0, 1 - distLight / 140) * 18 : 0

          /* Completion alignment ring when bundle locks onto target stack */
          let isPulse = false
          if (pulseRef.current > 0.02) {
            const dPulse = Math.hypot((px - pulseCenterX) * 0.82, (py - pulseCenterY) * 1.45)
            if (Math.abs(dPulse - pulseRadius) < 4.5 && pulseRef.current * 240 > threshold) {
              isPulse = true
            }
          }

          /* Tiny blinking crane apex aviation beacon */
          const isBeacon = beaconOn && Math.hypot(px - craneX, py - (apexY - 2)) < 2.6

          if (isBeacon) {
            out[idx] = accentColor[0]
            out[idx + 1] = accentColor[1]
            out[idx + 2] = accentColor[2]
          } else if (isPulse) {
            out[idx] = cyanColor[0]
            out[idx + 1] = cyanColor[1]
            out[idx + 2] = cyanColor[2]
          } else {
            const adjusted = clamp(lum - halo * 0.35, 0, 255)
            const drawInk = adjusted < threshold
            if (drawInk) {
              out[idx] = inkColor[0]
              out[idx + 1] = inkColor[1]
              out[idx + 2] = inkColor[2]
            } else {
              out[idx] = bgColor[0]
              out[idx + 1] = bgColor[1]
              out[idx + 2] = bgColor[2]
            }
          }
          out[idx + 3] = 255
        }
      }

      ctx.putImageData(outImg, 0, 0)

      /* Inspector chisel-tip highlighter sweep + leader callout over the inspected staging bay */
      const hl = highlightProgressRef.current
      if (hl > 0.01) {
        const hlColor = getHighlighterRgba(inspectionStatusRef.current, isDark)
        const pass1 = clamp(hl / 0.7, 0, 1)
        const pass2 = clamp((hl - 0.35) / 0.55, 0, 1)
        const leaderT = clamp((hl - 0.55) / 0.45, 0, 1)

        /* Pass 1: Broad chisel sweep across the newly staged material bundle & bay */
        drawChiselHighlighter(ctx, targetSlotX - 10, targetBaseY - 24, 78, 25, pass1, -0.032, hlColor, isDark)
        /* Pass 2: Quick lower pass along base dunnage & adjacent spotter datum */
        drawChiselHighlighter(ctx, targetSlotX - 6, targetBaseY - 2, 102, 18, pass2, 0.018, hlColor, isDark)

        /* Hand-drawn pen leader pointing from highlighted area toward the inspector sign-off */
        if (leaderT > 0.02) {
          const penInk = getInspectorPenColor(inspectionStatusRef.current, isDark)
          const startX = targetSlotX + 64
          const startY = targetBaseY - 26
          const ctrlX = startX + 34
          const ctrlY = startY - 38
          const endX = startX + 86
          const endY = startY - 64
          const t = easeOutCubic(leaderT)
          const curX = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * ctrlX + t * t * endX
          const curY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * ctrlY + t * t * endY

          ctx.save()
          ctx.strokeStyle = penInk
          ctx.globalAlpha = isDark ? 0.72 : 0.78
          ctx.lineWidth = 1.25
          ctx.lineCap = "round"
          ctx.beginPath()
          ctx.moveTo(startX, startY)
          ctx.quadraticCurveTo(startX + (ctrlX - startX) * t, startY + (ctrlY - startY) * t, curX, curY)
          ctx.stroke()

          /* Tiny ink dot anchoring the leader onto the highlighted bay */
          ctx.fillStyle = penInk
          ctx.beginPath()
          ctx.arc(startX, startY, 2.1, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => cancelAnimationFrame(rafId)
  }, [isDark])

  return (
    <footer
      ref={footerRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        pointerRef.current = {
          nx: clamp((e.clientX - rect.left) / rect.width, 0, 1),
          ny: clamp((e.clientY - rect.top) / rect.height, 0, 1),
          active: true,
        }
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false
        onHoverTag?.("")
      }}
      className="relative mt-16 overflow-hidden border-t border-border"
    >
      {/* Full-bleed Bayer-dithered construction site canvas (scroll-scrubbed + subtle ambient idle) */}
      <canvas
        ref={canvasRef}
        onClick={triggerReplay}
        onMouseEnter={() => onHoverTag?.(seated ? "CLICK TO REPLAY" : "SCROLL TO STAGE LOAD")}
        onMouseLeave={() => onHoverTag?.("")}
        className="absolute inset-x-0 bottom-0 h-[360px] w-full cursor-pointer object-cover object-bottom sm:h-[410px]"
        style={{ imageRendering: "pixelated" }}
        aria-label="Scroll-scrubbed Bayer-dithered construction site showing a telehandler delivering a banded material bundle from left to right into its staging slot while a background tower crane slews in the opposite direction"
      />

      {/* Soft top scrim so airy navigation floats cleanly above the crane skyline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64"
        style={{
          background: isDark
            ? "linear-gradient(to bottom, oklch(0.25 0.035 260) 0%, oklch(0.25 0.035 260 / 0.88) 58%, transparent 100%)"
            : "linear-gradient(to bottom, oklch(0.935 0.008 85) 0%, oklch(0.935 0.008 85 / 0.9) 58%, transparent 100%)",
        }}
      />

      {/* Seamless airy footer content floating above the live dithered jobsite */}
      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[580px] max-w-7xl flex-col justify-between px-6 pb-6 pt-12 sm:min-h-[640px] md:px-10 md:pt-14">
        {/* Upper Airy Nav Row — Zero Boxes */}
        <div className="pointer-events-auto grid gap-10 md:grid-cols-[1.2fr_1.5fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-2.5 w-2.5"
                style={{ backgroundColor: isDark ? "#FF4D8D" : "#C24B75" }}
                aria-hidden="true"
              />
              <span className="proto-serif text-3xl tracking-[-0.02em] text-foreground">
                Bartlett Builds
              </span>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-foreground/68">
              Field-tested systems for commercial construction, clean handoffs, and product operations.
            </p>
            <div className="mt-5 flex items-center gap-2.5 font-mono text-[9.5px] tracking-[0.12em] text-foreground/60">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: seated ? (isDark ? "#00D9FF" : "#0099B3") : isDark ? "#FF4D8D" : "#C24B75" }}
              />
              <span>
                {seated
                  ? `INSPECTION ${inspectionStatus} — BAY 04 HIGHLIGHTED & SIGNED`
                  : "STAGING LOAD (L→R) · CRANE COUNTER-SLEW"}
              </span>
            </div>
          </div>

          {/* 3 Minimal, Airy Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 text-[13px]">
            <div>
              <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-foreground/45">SHEETS</p>
              <ul className="mt-3.5 space-y-2.5 text-foreground/78">
                <li>
                  <button type="button" onClick={() => onNavigate("work")} className="hover:text-foreground hover:underline">
                    Selected Work
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate("approach")} className="hover:text-foreground hover:underline">
                    Operating Approach
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate("lab")} className="hover:text-foreground hover:underline">
                    Lab &amp; About
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate("contact")} className="hover:text-foreground hover:underline">
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-foreground/45">DRAFTING SHEET</p>
              <ul className="mt-3.5 space-y-2.5 text-foreground/78">
                <li>
                  <button type="button" onClick={onToggleMode} className="hover:text-foreground hover:underline">
                    Layer: {mode === "plan" ? "Plan → Field" : "Field → Plan"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onToggleTheme} className="hover:text-foreground hover:underline">
                    Surface: {isDark ? "Blueprint → Paper" : "Paper → Blueprint"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={triggerReplay} className="hover:text-foreground hover:underline">
                    Replay Delivery Sequence ↺
                  </button>
                </li>
                {movedCount > 0 ? (
                  <li>
                    <button type="button" onClick={onResetGrid} className="hover:text-foreground hover:underline">
                      Reset Grid ({movedCount})
                    </button>
                  </li>
                ) : null}
              </ul>
            </div>

            <div>
              <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-foreground/45">ELSEWHERE</p>
              <ul className="mt-3.5 space-y-2.5 text-foreground/78">
                <li>
                  <a
                    href={portfolioActions.linkedin.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground hover:underline"
                  >
                    LinkedIn ↗
                  </a>
                </li>
                <li>
                  <a
                    href={portfolioActions.substack.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground hover:underline"
                  >
                    Substack Notes ↗
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="hover:text-foreground hover:underline"
                  >
                    Back to Cover ↑
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Open Center Horizon Space + Direct-on-Sheet Inspector Sign-Off beside Highlighted Bay */}
        <div className="relative flex min-h-[290px] items-start justify-end pt-6 sm:min-h-[340px] sm:pt-10">
          {seated ? (
            <div
              key={signoffKey}
              className="inspector-signoff-enter pointer-events-auto mr-1 max-w-[310px] select-none sm:mr-6 md:mr-14"
              style={{ color: getInspectorPenColor(inspectionStatus, isDark) }}
              onMouseEnter={() => onHoverTag?.("MARK INSPECTION")}
              onMouseLeave={() => onHoverTag?.("")}
            >
              {/* Inspection Name written in pen directly on the drawing margin */}
              <div className="flex items-baseline justify-between gap-4 border-b border-current/25 pb-1">
                <span className="inspector-hand text-[20px] font-bold leading-none tracking-[0.02em]">
                  Final Handoff / Site Insp.
                </span>
                <span className="font-mono text-[8.5px] tracking-[0.12em] opacity-65">BAY 04</span>
              </div>

              {/* Animated Handwritten Pen-Stroke Signature + Live Date */}
              <div className="mt-2 flex items-end justify-between gap-4">
                <svg
                  viewBox="0 0 186 42"
                  className="h-10 w-[166px] overflow-visible"
                  aria-label="Inspector signature: B. Bartlett"
                >
                  <path
                    d="M 8 33 C 9 18, 12 7, 17 7 C 24 7, 25 14, 15 19 C 26 19, 28 29, 14 32 C 19 31, 27 29, 32 25"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="inspector-pen-stroke"
                    style={{ "--pen-len": 140, animationDelay: "0.28s" } as React.CSSProperties}
                  />
                  <path
                    d="M 42 32 C 44 19, 47 9, 53 9 C 59 9, 60 15, 50 19 C 61 19, 62 29, 48 31 C 57 30, 66 23, 72 22 C 74 22, 69 30, 74 29 C 79 28, 84 21, 88 22 C 90 23, 88 29, 93 28 C 98 27, 104 12, 108 10 C 107 18, 104 28, 110 28 C 115 28, 121 12, 125 10 C 123 19, 121 28, 128 27 C 134 26, 141 21, 147 22 C 149 23, 144 29, 152 27 C 160 25, 169 22, 178 21"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="inspector-pen-stroke"
                    style={{ "--pen-len": 340, animationDelay: "0.48s" } as React.CSSProperties}
                  />
                  <path
                    d="M 98 16 L 134 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    className="inspector-pen-stroke"
                    style={{ "--pen-len": 45, animationDelay: "1.05s" } as React.CSSProperties}
                  />
                </svg>
                <span className="inspector-hand pb-1 text-[21px] font-semibold leading-none tracking-[0.04em] opacity-90">
                  {inspectionDate || "12/10/26"}
                </span>
              </div>

              {/* Clickable Result Row — Active Status Circled in Pen */}
              <div
                role="radiogroup"
                aria-label="Inspection outcome"
                className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[9.5px] font-bold tracking-[0.1em]"
              >
                {INSPECTION_STATUSES.map((status) => {
                  const active = inspectionStatus === status
                  return (
                    <button
                      key={status}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setInspectionStatus(status)}
                      className={"relative px-1.5 py-0.5 transition-opacity " + (active ? "opacity-100" : "opacity-48 hover:opacity-85")}
                    >
                      <span>{status}</span>
                      {active ? (
                        <svg
                          key={`${status}-${signoffKey}`}
                          viewBox="0 0 88 30"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-x-1.5 -inset-y-1 h-[calc(100%+8px)] w-[calc(100%+12px)] overflow-visible"
                        >
                          <path
                            d="M 10 6 C 28 1, 68 1, 80 10 C 88 16, 82 27, 52 28 C 22 29, 3 23, 5 13 C 6 8, 16 4, 28 4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            className="inspector-circle-stroke"
                            style={{ animationDelay: "0.75s" }}
                          />
                        </svg>
                      ) : null}
                    </button>
                  )
                })}
              </div>

              {inspectionStatus === "FAILED" ? (
                <p className="inspector-hand mt-2 text-[17px] leading-tight">
                  Correction notice?{" "}
                  <a
                    href={portfolioActions.linkedin.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                  >
                    Flag it on LinkedIn ↗
                  </a>
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Quiet Bottom Micro-Bar pinned to the lower horizon edge */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 border-t border-foreground/15 pt-4 font-mono text-[9px] tracking-[0.14em] text-foreground/60">
          <span>
            {contactSectionContent.documentStamp.name} · {heroSectionContent.drawingNotes.drawingNumber}
          </span>
          <button
            type="button"
            onClick={triggerReplay}
            className="hover:text-foreground"
          >
            {seated ? "CLICK HORIZON TO REPLAY DELIVERY ↺" : "SCROLL TO STAGE MATERIAL →"}
          </button>
          <span>{contactSectionContent.documentStamp.year} · REV.04</span>
        </div>
      </div>
    </footer>
  )
}
