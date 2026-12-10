"use client"

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from "react"
import { useReality } from "./reality-provider"
import { drawTower, type FloorPick } from "./tower-render"
import { floorNotes, floors, hull, outlines, project, tiltByReality, towerSize, visibleFaces, zeroAngle } from "./tower-geometry"
import "./tower-index.css"

type TowerIndexProps = {
  onPreview: (index: number | null) => void
  onSelect: (index: number) => void
}

const startSin = Math.sin(zeroAngle*Math.PI/180)
const startCos = Math.cos(zeroAngle*Math.PI/180)
const initial = floors.map((floor,i) => {
  const point = (p: Parameters<typeof project>[0]) => project(p,i,startSin,startCos,tiltByReality.plan)
  const drawing = visibleFaces(floor,startSin,startCos,false).map(face => {
    const vertices = face.corners.map(point)
    return "M"+vertices.map(p => p.map(n => n.toFixed(1)).join(" ")).join("L")+"Z"
  })
  return {drawing, hit:hull(outlines[i].map(point)).map(p => p.join(",")).join(" ")}
})

const overprint = [
  ["Kitchen","Release"], ["Field","Sequence"], ["Field","Practice"], ["Role","Inquiries"],
] as const

const legend = {
  plan: "Measured axonometric",
  field: "Material study",
  systems: "Vertex lattice",
}

function ViewTime() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const tick = () => setSeconds(Math.floor(performance.now() / 1000))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])
  const clock = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(part => String(part).padStart(2, "0")).join(":")
  return <span className="tower-view-time">View <time>{clock}</time></span>
}

export function TowerIndex({ onPreview, onSelect }: TowerIndexProps) {
  const { reality } = useReality()
  const title = useId()
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const hits = useRef<(SVGPolygonElement | null)[]>([])
  const picks = useRef<FloorPick[]>([])
  const picker = useRef<CanvasRenderingContext2D | null>(null)
  const angleOutput = useRef<HTMLOutputElement>(null)
  const [hovered,setHovered] = useState<number | null>(null)
  const [automatic,setAutomatic] = useState(true)
  const [reduced,setReduced] = useState(false)
  const [departing,setDeparting] = useState<number | null>(null)
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const drag = useRef<{ id: number; x: number; y: number; lastX: number; time: number; moved: boolean; floor: number | null } | null>(null)
  const motion = useRef({ angle:zeroAngle, speed:0, lift:[0,0,0,0], pull:0, hover:null as number | null, departure:null as number | null, auto:true, reduced:false })
  const repaint = useRef<() => void>(() => {})
  const labels = floorNotes

  function preview(index: number | null) {
    if (motion.current.departure !== null || motion.current.hover === index) return
    motion.current.hover = index
    if (index !== null) motion.current.speed = 0
    setHovered(index)
    onPreview(index)
    repaint.current()
  }

  function select(index: number) {
    if (motion.current.departure !== null) return
    preview(index)
    motion.current.departure = index
    setDeparting(index)
    repaint.current()
    timeout.current = setTimeout(() => {
      onSelect(index)
      // F1 may replace the tower with a case plate. Other floors scroll away.
      motion.current.departure = null
      motion.current.hover = null
      setDeparting(null)
      setHovered(null)
      onPreview(null)
      repaint.current()
    }, motion.current.reduced ? 0 : index === 0 ? 280 : 150)
  }

  useEffect(() => () => clearTimeout(timeout.current), [])

  useEffect(() => {
    const figure = root.current
    const surface = canvas.current
    if (!figure || !surface) return
    const ctx = surface.getContext("2d")
    if (!ctx) return
    picker.current ??= document.createElement("canvas").getContext("2d")
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const state = motion.current
    let visible = true
    let raf = 0
    let previous = 0
    let lastAngle = ""
    let needsDraw = true

    function schedule() {
      needsDraw = true
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame)
    }
    function frame(now: number) {
      raf = 0
      if (!visible || document.hidden || !surface || !ctx || !figure) return
      const dt = Math.min(64, previous ? now-previous : 16)
      const active = state.departure ?? state.hover
      const spin = state.auto && !state.reduced && !drag.current && active === null
      const drifting = !drag.current && !state.reduced && Math.abs(state.speed)>.01
      let easing = false
      // Limit the canvas to 30 fps. Pointer and keyboard changes get an
      // immediate frame even if the idle motor has been paused.
      if (dt>=32 || needsDraw) {
        previous = now
        if (drifting) {
          state.angle += state.speed*dt
          state.speed *= Math.pow(.90,dt/16)
        } else if (spin) state.angle += dt*.0035
        const blend = state.reduced ? 1 : 1-Math.exp(-dt/66)
        for (let i=0; i<4; i++) {
          const target = i===active ? 1 : 0
          state.lift[i] += (target-state.lift[i])*blend
          if (Math.abs(target-state.lift[i])>.002) easing = true
        }
        const targetPull = state.departure===0 ? 1 : 0
        state.pull += (targetPull-state.pull)*blend
        if (Math.abs(targetPull-state.pull)>.002) easing = true
        drawTower(ctx,reality,{ angle:state.angle, lift:state.lift, pull:state.pull, target:active, time:state.reduced ? 0 : now },hits.current,picks.current)
        const degrees = String(Math.round((state.angle%360+360)%360)%360).padStart(3,"0")+"°"
        if (lastAngle!==degrees && angleOutput.current) angleOutput.current.textContent = degrees
        lastAngle = degrees
        figure.dataset.ready = "true"
        needsDraw = false
      } else {
        easing = true
      }
      if (spin || drifting || easing || (!state.reduced && reality==="systems" && active!==null)) raf=requestAnimationFrame(frame)
    }
    function resize() {
      if (!surface || !ctx) return
      const bounds = surface.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth<768 ? 1.5 : 2)
      surface.width = Math.max(1,Math.floor(bounds.width*dpr))
      surface.height = Math.max(1,Math.floor(bounds.height*dpr))
      ctx.setTransform(surface.width/towerSize.width,0,0,surface.height/towerSize.height,0,0)
      schedule()
    }
    function preference() {
      state.reduced = media.matches
      setReduced(media.matches)
      if (media.matches) { state.auto=false; state.speed=0; setAutomatic(false) }
      schedule()
    }
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) { previous=0; schedule() }
      else { cancelAnimationFrame(raf); raf=0 }
    })
    const observer = new ResizeObserver(resize)
    viewport.observe(figure)
    observer.observe(surface)
    document.addEventListener("visibilitychange",schedule)
    media.addEventListener("change",preference)
    preference()
    resize()
    repaint.current = schedule
    return () => {
      cancelAnimationFrame(raf)
      viewport.disconnect()
      observer.disconnect()
      document.removeEventListener("visibilitychange",schedule)
      media.removeEventListener("change",preference)
      repaint.current=()=>{}
    }
  },[reality])

  function floorAt(event: PointerEvent<SVGSVGElement>, keepPreview = false) {
    const label = event.target instanceof SVGRectElement ? event.target.closest("[data-floor-hit]") : null
    if (label) return Number(label.getAttribute("data-floor-hit"))

    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height || !picker.current) return null
    const x = (event.clientX - bounds.left) * towerSize.width / bounds.width
    const y = (event.clientY - bounds.top) * towerSize.height / bounds.height
    for (let i = picks.current.length - 1; i >= 0; i--) {
      const { faces, offset } = picks.current[i]
      if (picker.current.isPointInPath(faces, x - offset[0], y - offset[1])) return i
      // Let the pointer rest over the original printing while its floor lifts.
      if (keepPreview && motion.current.hover === i && picker.current.isPointInPath(faces, x, y)) return i
    }
    return null
  }
  const pointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (!event.isPrimary || event.button!==0) return
    drag.current = {id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,time:event.timeStamp,moved:false,floor:floorAt(event)}
    event.currentTarget.setPointerCapture(event.pointerId)
    motion.current.speed=0
  }
  const pointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const pointer=drag.current
    if (!pointer) {
      if (event.pointerType!=="touch") preview(floorAt(event, true))
      return
    }
    if (pointer.id!==event.pointerId) return
    const dx=event.clientX-pointer.x, dy=event.clientY-pointer.y
    if (!pointer.moved && Math.abs(dx)>5 && (event.pointerType!=="touch" || Math.abs(dx)>Math.abs(dy))) {
      pointer.moved=true
      root.current?.setAttribute("data-dragging","true")
      preview(null)
    }
    if (!pointer.moved) return
    const change=(event.clientX-pointer.lastX)*.56
    motion.current.angle+=change
    motion.current.speed=Math.max(-.55,Math.min(.55,change/Math.max(8,event.timeStamp-pointer.time)))
    pointer.time=event.timeStamp
    pointer.lastX=event.clientX
    repaint.current()
  }
  const pointerEnd = (event: PointerEvent<SVGSVGElement>) => {
    const pointer=drag.current
    if (!pointer || pointer.id!==event.pointerId) return
    drag.current=null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    root.current?.removeAttribute("data-dragging")
    if (event.type==="pointerup" && !pointer.moved && pointer.floor!==null &&
        Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)<9) select(pointer.floor)
    else if (event.type==="pointercancel" || event.timeStamp-pointer.time>100 || motion.current.reduced) motion.current.speed=0
    repaint.current()
  }
  const active=departing ?? hovered
  return <figure ref={root} className="tower-index" aria-labelledby={title} data-hero-render={reality}
    data-preview-floor={active === null ? "" : "F"+(active+1)} data-pulling={departing===0 ? "true" : undefined}
    style={{"--floor-ink":active===null ? "var(--reality-ink)" : reality==="systems" ? labels[active].neon : labels[active].ink} as CSSProperties}>
    <figcaption id={title} className="tower-caption">
      <span>Voxel index <b>/ 01</b></span>
      {reality === "systems" && <ViewTime/>}
      {reality === "field" && <span className="tower-punch">Section A–A</span>}
      <span>{legend[reality]}</span>
    </figcaption>
    <div className="tower-stage">
      {active!==null && <div className="tower-overprint" aria-hidden="true" key={active}>
        <span>{overprint[active][0]}</span><span>{overprint[active][1]}</span>
      </div>}
      <canvas ref={canvas} width="600" height="465" aria-hidden="true"/>
      <svg className="tower-picking" viewBox="0 0 600 465" aria-hidden="true" onPointerDown={pointerDown}
        onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
        onPointerLeave={()=>{if(!drag.current) preview(null)}}>
        <g className="tower-print-fallback" pointerEvents="none">
          {initial.map((item,i)=><g key={i} stroke={labels[i].ink} strokeWidth=".8">
            {item.drawing.map((path,j)=><path key={j} d={path} fill="#f3f0e7"/>)}
          </g>)}
        </g>
        {initial.map((item,i)=><g key={i} data-floor-hit={i} className="tower-pick">
          <polygon points={item.hit} ref={node=>{hits.current[i]=node}} />
          <rect x="505" y={[361,251,164,77][i]} width="84" height="37" />
        </g>)}
      </svg>
    </div>
    <div className="tower-instruments"><span className="tower-gesture">Drag to orbit</span><span className="tower-touch-hint">Tap a floor to open</span>
      <output ref={angleOutput} aria-label="Tower azimuth">032°</output>
      <button type="button" aria-pressed={reduced ? undefined : automatic} aria-label={reduced ? "Rotate drawing by 15 degrees" : automatic ? "Pause automatic orbit" : "Start automatic orbit"} onClick={()=>{
        motion.current.auto=!automatic
        if (motion.current.reduced) {
          motion.current.angle+=15
          motion.current.auto=false
        }
        setAutomatic(motion.current.auto)
        repaint.current()
      }}><i aria-hidden="true">{automatic?"Ⅱ":"↻"}</i> {reduced?"Turn":automatic?"Pause":"Orbit"}</button>
    </div>
    <nav className="tower-keys" aria-label="Tower floors">
      {labels.map((floor,i)=><button type="button" key={floor.name} aria-label={i===0 ? "F1 Work — open kitchen handoff drawing" : "F"+(i+1)+" "+floor.target}
        data-active={active===i}
        style={{"--key-ink":reality==="systems"?floor.neon:floor.ink} as CSSProperties}
        onPointerEnter={e=>{if (e.pointerType!=="touch") preview(i)}} onPointerLeave={()=>preview(null)}
        onFocus={()=>preview(i)} onBlur={()=>preview(null)} onClick={()=>select(i)}>
        <span>F{i+1}</span>{floor.name}<i aria-hidden="true">↗</i></button>)}
    </nav>
  </figure>
}
