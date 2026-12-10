"use client"

import { useEffect, useRef, useState } from "react"

import { type Reality, useReality } from "./reality-provider"
import { ConstructionElevation } from "./construction-elevation"
import { followSheetLink } from "./proof-address"
import "./reality-assets.css"
import "./horizon-motion.css"

type FooterTarget = "work" | "approach" | "lab" | "about" | "contact"
type InspectionStatus = "PASSED" | "PARTIAL" | "PENDING" | "FAILED"

const INSPECTION_STATUSES: InspectionStatus[] = ["PASSED", "PARTIAL", "PENDING", "FAILED"]

const highlightInk: Record<InspectionStatus, string> = {
  PASSED: "rgba(228, 245, 54, 0.64)",
  PARTIAL: "rgba(255, 204, 51, 0.56)",
  PENDING: "rgba(72, 204, 232, 0.48)",
  FAILED: "rgba(242, 76, 114, 0.48)",
}

const outcomeNotes: Record<InspectionStatus, string> = {
  PASSED: "Bay released. The receiving crew can take the load.",
  PARTIAL: "Partial release. Record the outstanding items.",
  PENDING: "Hold the load in the bay pending inspection.",
  FAILED: "Keep the bay closed. Correct the issue and reinspect.",
}

function penInk(status: InspectionStatus) {
  return status === "FAILED" ? "#8f1936" : "#152544"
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
  fillStyle: string
) {
  const w = width * easeOutCubic(progress)
  if (w <= 2) return

  const bevel = height * 0.34
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(slantRad)
  ctx.globalCompositeOperation = "multiply"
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
  movedCount: number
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

const sheetNotes = {
  plan: { drawing: "E–04 / South elevation", replay: "Replay steel placement" },
  field: { drawing: "F–04 / Staging bay", replay: "Replay delivery" },
  systems: { drawing: "S–04 / Load path", replay: "Retrace load path" },
}

interface HorizonSceneProps {
  reality: Reality
  inspectionStatus: InspectionStatus
  setInspectionStatus: (status: InspectionStatus) => void
  onHoverTag?: (tag: string) => void
}

function HorizonScene({ reality, inspectionStatus, setInspectionStatus, onHoverTag }: HorizonSceneProps) {
  const field = reality === "field"
  const plan = reality === "plan"
  const horizonRef = useRef<HTMLDivElement>(null)
  const motionCueRef = useRef<HTMLSpanElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dateRef = useRef<HTMLTimeElement>(null)
  const [visible, setVisible] = useState(false)
  const [seated, setSeated] = useState(false)
  const [planSettled, setPlanSettled] = useState(false)
  const [entry, setEntry] = useState(0)
  const fieldTime = useRef(0)
  const fieldActive = useRef(false)
  const pointerRef = useRef({ nx: 0.5, ny: 0.65, active: false })
  const inspectionStatusRef = useRef(inspectionStatus)
  const redrawRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    inspectionStatusRef.current = inspectionStatus
    redrawRef.current?.()
  }, [inspectionStatus])

  useEffect(() => {
    if (dateRef.current) dateRef.current.textContent = formatInspectionDate(new Date())
  }, [seated])

  useEffect(() => {
    const horizon = horizonRef.current
    if (!horizon) return
    const motionCue = motionCueRef.current
    const page = document.documentElement
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const orientation = window.matchMedia("(orientation: landscape)")
    const isLandscape = () => window.innerWidth > window.innerHeight
    let inView = false
    let cueInView = !motionCue
    let started = false
    let reduced = motionPreference.matches
    let landscape = isLandscape()
    let footerGap: number | null = null
    const rememberFooterGap = () => {
      // WebKit can scroll using the new viewport before updating the orientation query.
      if (motionPreference.matches !== reduced || isLandscape() !== landscape) return
      footerGap = inView ? Math.max(0, page.scrollHeight - page.clientHeight - window.scrollY) : null
    }
    const update = () => {
      const prefersReducedMotion = motionPreference.matches
      const playing = inView && (started || cueInView || prefersReducedMotion) && !document.hidden
      if (playing && !started) {
        started = true
        if (!field) setEntry(sequence => sequence + 1)
      }
      if (plan && playing && prefersReducedMotion) setPlanSettled(true)
      fieldActive.current = playing
      setVisible(playing)
    }
    const keepFooterInView = () => {
      reduced = motionPreference.matches
      landscape = isLandscape()
      if (footerGap !== null) {
        const top = Math.max(0, page.scrollHeight - page.clientHeight - footerGap)
        if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: "instant" })
      }
      update()
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === motionCue) {
          cueInView = entry.isIntersecting
        } else if (entry.intersectionRatio >= 0.24) {
          inView = true
        } else if (!entry.isIntersecting) {
          inView = false
          // FIELD resumes an existing delivery. PLAN and SYSTEM replay on re-entry.
          if (!field) started = false
          if (plan) setPlanSettled(false)
        }
      }
      update()
      rememberFooterGap()
    }, { threshold: [0, 0.24] })
    observer.observe(horizon)
    if (motionCue) observer.observe(motionCue)
    // The method and section layout above the footer can resize after either change.
    window.addEventListener("scroll", rememberFooterGap, { passive: true })
    motionPreference.addEventListener("change", keepFooterInView)
    orientation.addEventListener("change", keepFooterInView)
    document.addEventListener("visibilitychange", update)
    return () => {
      window.removeEventListener("scroll", rememberFooterGap)
      motionPreference.removeEventListener("change", keepFooterInView)
      orientation.removeEventListener("change", keepFooterInView)
      document.removeEventListener("visibilitychange", update)
      observer.disconnect()
    }
  }, [field, plan])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!field || !canvas || !visible) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let reducedMotion = preference.matches

    /* Crisp Bayer-dithered logical canvas (high mechanical detail + unmistakable pixel stipple) */
    const W = 640
    const H = 300
    const surface=document.createElement("canvas")
    surface.width=W
    surface.height=H
    const pixels=surface.getContext("2d")
    if (!pixels) return
    const adjustSize=()=>{
      const limit=window.innerWidth<768 ? 1.5 : 2
      const scale=Math.min(1, canvas.clientWidth*limit/W, canvas.clientHeight*limit/H)
      const width = Math.max(1, Math.floor(W * scale))
      const height = Math.max(1, Math.floor(H * scale))
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
    }
    adjustSize()


    /* Offscreen grayscale scene canvas */
    const sceneCanvas = document.createElement("canvas")
    sceneCanvas.width = W
    sceneCanvas.height = H
    const sctx = sceneCanvas.getContext("2d", { willReadFrequently: true })
    if (!sctx) return

    const outImg = pixels.createImageData(W, H)
    // Blend the outer ink columns of the delivery into the full-bleed horizon.
    const edgeAlpha = Float32Array.from({ length: W }, (_, x) => {
      const t = Math.min(1, x / 56, (W - 1 - x) / 56)
      return t * t * (3 - 2 * t)
    })
    let rafId = 0
    let lastTime = performance.now()
    let delivered = false
    const pickupAt = 2.15
    const deliveryEnd = 7.35
    const seatedAt = pickupAt + (deliveryEnd - pickupAt) * (0.89 - 0.16) / 0.84

    const render = (now: number) => {
      rafId = 0
      if (!fieldActive.current) return
      const frameInterval = 1000 / (fieldTime.current > 11 ? 12 : delivered ? 18 : 24)
      if (!reducedMotion && now - lastTime < frameInterval) {
        rafId = requestAnimationFrame(render)
        return
      }
      fieldTime.current += Math.min(0.15, Math.max(0, now - lastTime) / 1000)
      if (reducedMotion) fieldTime.current = Math.max(11, fieldTime.current)
      lastTime = now
      const tSec = fieldTime.current
      const p = tSec < pickupAt
        ? 0.16 * tSec / pickupAt
        : 0.16 + 0.84 * clamp((tSec - pickupAt) / (deliveryEnd - pickupAt), 0, 1)
      const isSeatedNow = tSec >= seatedAt
      if (delivered !== isSeatedNow) {
        delivered = isSeatedNow
        setSeated(delivered)
      }
      const inkTime = tSec - seatedAt
      const highlight = isSeatedNow ? clamp(inkTime / 0.9, 0, 1) : 0

      /* =====================================================================
         1. DRAW HIGH-DETAIL GRAYSCALE CONSTRUCTION SCENE TO OFFSCREEN CANVAS
            Luminance convention: 255 = pure paper sky, 0 = deepest ink
      ===================================================================== */
      const groundY = 258
      // The full-width elevation supplies the paper and ground plane.
      // White resolves to transparent pixels in the Bayer pass below.
      sctx.fillStyle = "#ffffff"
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

      /* Two bearing plates carry the new roof steel above the existing deck. */
      const beamSeatX = bldgX + 58
      const beamSeatY = bldgTop - 19
      for (const x of [beamSeatX - 21, beamSeatX + 21]) {
        sctx.fillStyle = "#282828"
        sctx.fillRect(x - 1.8, beamSeatY, 3.6, bldgTop - beamSeatY)
        sctx.fillRect(x - 4.5, beamSeatY, 9, 2.5)
      }

      /* =====================================================================
         3. TOWER CRANE — lift from the yard, slew to the frame, seat the steel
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

      const craneReach = 106
      const liftStart = 0.5
      const beamSetAt = 6.65
      const slew = easeInOutCubic((tSec - 1.75) / 3.8)
      const seatAngle = Math.acos((beamSeatX - craneX) / craneReach)
      const emptyReturn = reducedMotion ? 0 : (1 - Math.cos(Math.max(0, tSec - 8.1) * 0.66)) / 2
      const slewAngle = 2.48 + (seatAngle - 2.48) * slew + 0.86 * emptyReturn
      const jibDir = Math.cos(slewAngle)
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

      /* Keep the suspended beam registered to the bearing plates as the sling goes slack. */
      const trolleyX = craneX + craneReach * jibDir
      const trolleyY = jibY + 3
      const craneLift = easeInOutCubic((tSec - liftStart) / 1.45)
      const craneLower = easeInOutCubic((tSec - 5.3) / (beamSetAt - 5.3))
      const craneRetract = easeInOutCubic((tSec - beamSetAt) / 1.3)
      const pendulumSway = reducedMotion ? 0 : Math.sin(tSec * 1.65) * 3.3 * (1 - craneLower)
      const hookX = trolleyX + pendulumSway
      const hookY = 154 - 58 * craneLift + (beamSeatY - 8 - 15 - 96) * craneLower - 11 * craneRetract
      const craneLoaded = tSec < beamSetAt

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
      const beamY = craneLoaded ? hookY + 15 : beamSeatY - 8
      const beamHalfW = 27
      if (craneLoaded) {
        sctx.strokeStyle = "#2a2a2a"
        sctx.beginPath()
        sctx.moveTo(hookX, hookY + 6)
        sctx.lineTo(hookX - beamHalfW * 0.65, beamY)
        sctx.moveTo(hookX, hookY + 6)
        sctx.lineTo(hookX + beamHalfW * 0.65, beamY)
        sctx.stroke()
      }

      /* One I-beam stays in place after the crane releases it. */
      sctx.save()
      sctx.translate(craneLoaded ? hookX : beamSeatX, beamY)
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
            Pickup, carry, placement and fork withdrawal
      ===================================================================== */
      // Approach the grounded bundle, lift it clear, traverse, then retract the empty forks.
      const approach = easeInOutCubic(p / 0.16)
      const lift = easeInOutCubic((p - 0.16) / 0.22)
      const traverse = easeInOutCubic((p - 0.31) / 0.40)
      const lower = easeInOutCubic((p - 0.66) / 0.23)
      const withdraw = easeInOutCubic((p - 0.89) / 0.11)
      const idleEngine = reducedMotion ? 0 : Math.sin(tSec * 14) * 0.25
      const backOut = easeInOutCubic((tSec - deliveryEnd - 0.25) / 3.25)
      const machineX = -148 + 198 * approach + 126 * traverse - 26 * withdraw - 112 * backOut
      const wheelRot = (machineX - 50) / 15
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
      const boomAngle = 0.285 - lift * 0.78 + lower * 0.535 + backOut * 0.245
      const boomLen = 78 + (lower - backOut) * 22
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
      // The pallet stays on the ground while the forks slide underneath.
      const pickupX = 50 + 20 + Math.cos(0.285) * 78 + 2
      const bundleX = p < 0.16 ? pickupX : isSeatedNow ? bundleTargetX : bundleOnForkX
      const bundleY = p < 0.16 ? groundY - 21 : isSeatedNow ? bundleTargetY : bundleOnForkY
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
      const out = outImg.data

      const bgColor = [255, 255, 255]
      const inkColor = [32, 49, 46]
      const accentColor = [166, 52, 37]

      const lightX = pointerRef.current.active ? pointerRef.current.nx * W : W * 0.45
      const lightY = pointerRef.current.active ? pointerRef.current.ny * H : H * 0.55
      const beaconOn = !reducedMotion && Math.sin(tSec * 3.2) > 0.35

      for (let py = 0; py < H; py += 1) {
        const bayerRow = BAYER_4X4[py & 3]
        for (let px = 0; px < W; px += 1) {
          const idx = (py * W + px) * 4
          const lum = src[idx] // grayscale 0 (ink) .. 255 (paper)
          const threshold = bayerRow[px & 3]

          /* Subtle cursor halo brightening/emphasis */
          const distLight = pointerRef.current.active ? Math.sqrt((px-lightX)**2+(py-lightY)**2) : 0
          const halo = pointerRef.current.active ? Math.max(0, 1 - distLight / 140) * 18 : 0

          /* Tiny blinking crane apex aviation beacon */
          const isBeacon = beaconOn && Math.abs(py-apexY+2) < 3 && (px-craneX)**2+(py-apexY+2)**2 < 6.76

          let alpha=255
          if (isBeacon) {
            out[idx] = accentColor[0]
            out[idx + 1] = accentColor[1]
            out[idx + 2] = accentColor[2]
          } else {
            const adjusted = clamp(lum - halo * 0.35, 0, 255)
            const drawInk = adjusted < threshold
            if (drawInk) {
              out[idx] = inkColor[0]
              out[idx + 1] = inkColor[1]
              out[idx + 2] = inkColor[2]
            } else {
              alpha=0
              out[idx] = bgColor[0]
              out[idx + 1] = bgColor[1]
              out[idx + 2] = bgColor[2]
            }
          }
          out[idx + 3] = alpha * edgeAlpha[px]
        }
      }

      pixels.putImageData(outImg, 0, 0)

      /* Inspector chisel-tip highlighter sweep + leader callout over the inspected staging bay */
      const hl = highlight
      if (hl > 0.01) {
        const hlColor = highlightInk[inspectionStatusRef.current]
        const pass1 = clamp(hl / 0.7, 0, 1)
        const leaderT = clamp((hl - 0.55) / 0.45, 0, 1)

        // A narrow chisel mark follows the top edge of the seated bundle.
        // Keep the steel and fork below it readable in the completed section.
        drawChiselHighlighter(pixels, targetSlotX - 5, targetBaseY - 25, 72, 8, pass1, -0.035, hlColor)

        /* Hand-drawn pen leader pointing from highlighted area toward the inspector sign-off */
        if (leaderT > 0.02) {
          const ink = penInk(inspectionStatusRef.current)
          const startX = targetSlotX + 64
          const startY = targetBaseY - 26
          const ctrlX = startX + 34
          const ctrlY = startY - 38
          const endX = startX + 86
          const endY = startY - 64
          const t = easeOutCubic(leaderT)
          const curX = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * ctrlX + t * t * endX
          const curY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * ctrlY + t * t * endY

          pixels.save()
          pixels.strokeStyle = ink
          pixels.globalAlpha = 0.78
          pixels.lineWidth = 1.25
          pixels.lineCap = "round"
          pixels.beginPath()
          pixels.moveTo(startX, startY)
          pixels.quadraticCurveTo(startX + (ctrlX - startX) * t, startY + (ctrlY - startY) * t, curX, curY)
          pixels.stroke()

          /* Tiny ink dot anchoring the leader onto the highlighted bay */
          pixels.fillStyle = ink
          pixels.beginPath()
          pixels.arc(startX, startY, 2.1, 0, Math.PI * 2)
          pixels.fill()
          pixels.restore()
        }
      }

      ctx.imageSmoothingEnabled=false
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(surface,0,0,canvas.width,canvas.height)
      if (!reducedMotion) rafId = requestAnimationFrame(render)
    }

    const redraw = () => {
      cancelAnimationFrame(rafId)
      lastTime = performance.now() - 70
      rafId = requestAnimationFrame(render)
    }
    const changeMotion = () => {
      reducedMotion = preference.matches
      redraw()
    }
    const resize = new ResizeObserver(() => {
      adjustSize()
      redraw()
    })
    resize.observe(canvas)
    preference.addEventListener("change", changeMotion)
    redrawRef.current = redraw
    redraw()
    return () => {
      redrawRef.current = null
      preference.removeEventListener("change", changeMotion)
      cancelAnimationFrame(rafId)
      resize.disconnect()
    }
  }, [field, visible])

  return (
      <div ref={horizonRef} className="footer-horizon" data-visible={visible} data-delivered={field && seated}
        data-plan-settled={planSettled || undefined}>
        {reality !== "systems" && <span ref={motionCueRef} className="horizon-motion-cue" aria-hidden="true" />}
        <ConstructionElevation key={entry} systems={reality === "systems"} erection={reality === "plan"}/>
        {field && <>
          <canvas ref={canvasRef} data-horizon="telehandler" className="footer-delivery" aria-label="Dithered telehandler delivering a bundle to the staging bay"
            onPointerMove={e=>{
              const r=e.currentTarget.getBoundingClientRect()
              pointerRef.current={nx:clamp((e.clientX-r.left)/r.width,0,1), ny:clamp((e.clientY-r.top)/r.height,0,1), active:true}
            }} onPointerLeave={()=>{pointerRef.current.active=false;onHoverTag?.("")}}/>
          {seated && <div className="footer-inspection">
            <div className="inspection-legend">BAY 04 / INSPECTION STUDY</div>
            <div className="inspection-signature" style={{color:penInk(inspectionStatus)}}>
                <svg
                  viewBox="0 0 186 42"
                  className="signature-ink"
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
              <time ref={dateRef}/>
            </div>
            <div role="group" aria-label="Mark inspection outcome" className="inspection-outcomes"
              onKeyDown={event => {
                const delta = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0
                if (!delta) return
                const keys = Array.from(event.currentTarget.querySelectorAll("button"))
                const index = keys.indexOf(event.target as HTMLButtonElement)
                if (index < 0) return
                event.preventDefault()
                const next = (index + delta + keys.length) % keys.length
                setInspectionStatus(INSPECTION_STATUSES[next])
                keys[next].focus()
              }}>
              {INSPECTION_STATUSES.map(status=><button type="button" key={status} aria-pressed={inspectionStatus===status}
                onClick={()=>setInspectionStatus(status)}>{status}
                {inspectionStatus===status && <svg viewBox="0 0 88 30" preserveAspectRatio="none" aria-hidden="true"><path d="M 10 6 C 28 1, 68 1, 80 10 C 88 16, 82 27, 52 28 C 22 29, 3 23, 5 13 C 6 8, 16 4, 28 4" className="inspector-circle-stroke"/></svg>}
              </button>)}
            </div>
            <p role="status" className="inspection-result">{outcomeNotes[inspectionStatus]}</p>
          </div>}
        </>}
      </div>
  )
}

export function DitheredVoxelFooter({ movedCount, onResetGrid, onNavigate, onHoverTag }: DitheredVoxelFooterProps) {
  const { reality, cycleReality } = useReality()
  const [take, setTake] = useState(0)
  const [inspectionStatus, setInspectionStatus] = useState<InspectionStatus>("PASSED")
  const { drawing, replay } = sheetNotes[reality]

  return (
    <footer className="reality-footer" data-footer-render={reality}>
      <div className="footer-head">
        <div className="footer-name">
          <p>Bartlett Builds<span aria-hidden="true">.</span></p>
        </div>
        <nav aria-label="Footer navigation">
          <button type="button" onClick={()=>onNavigate("work")}>Selected work ↑</button>
          <button type="button" onClick={()=>onNavigate("lab")}>Lab &amp; about ↑</button>
          <a href="#reality-sheet" onClick={followSheetLink}>Back to cover ↑</a>
          {movedCount>0 && <button className="footer-reset" type="button" onClick={onResetGrid}>Reset sheet ({movedCount})</button>}
        </nav>
      </div>
      <HorizonScene key={reality + take} reality={reality} inspectionStatus={inspectionStatus}
        setInspectionStatus={setInspectionStatus} onHoverTag={onHoverTag} />
      <div className="footer-docket">
        <span>{drawing}</span>
        <button className="horizon-replay" type="button" onClick={() => setTake(value => value + 1)}>{replay} ↺</button>
        <button type="button" onClick={cycleReality}>Next reality →</button>
      </div>
    </footer>
  )
}
