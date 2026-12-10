"use client"

import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react"
import { useReality } from "./reality-provider"
import { corners, members, type ModelPoint } from "./voxel-model"
import "./reality-assets.css"

const floors = [
  { name: "Work", target: "work" },
  { name: "Approach", target: "approach" },
  { name: "Lab + fit", target: "lab" },
  { name: "Contact", target: "contact" },
] as const

type DrawingTarget = (typeof floors)[number]["target"]
const edges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
]
const names = { plan: "Frame elevation", field: "As-built massing", systems: "Structural lattice" }

function duration(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":")
}

function SessionDuration() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const tick = () => setSeconds(Math.floor(performance.now() / 1000))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])
  return <time>{duration(seconds)}</time>
}

function cross(x: number, y: number, radius: number) {
  return `M${x - radius} ${y}h${radius * 2}m${-radius} ${-radius}v${radius * 2}`
}

export function RealityHeroDrawing({ onNavigate }: { onNavigate: (target: DrawingTarget) => void }) {
  const { reality } = useReality()
  const id = useId().replace(/:/g, "")
  const [orbit, setOrbit] = useState(0)
  const plan = reality === "plan"
  const angle = (orbit + (plan ? 0 : reality === "field" ? 32 : 45)) % 360
  const [activeFloor, setActiveFloor] = useState(0)
  const [reviewed, setReviewed] = useState<number[]>([])
  const drag = useRef<{ x: number; y: number; angle: number; moved: boolean } | null>(null)
  const isSystem = reality === "systems"
  const isField = reality === "field"

  const geometry = useMemo(() => {
    const radians = (angle * Math.PI) / 180
    const co = Math.cos(radians),
      si = Math.sin(radians)
    const project = ([x, y, z]: ModelPoint) =>
      [259 + (x * co - y * si) * (plan ? 26 : 24), 301 + (x * si + y * co) * (plan ? 0 : 7.5) - z * 23] as [
        number,
        number,
      ]
    const defs = [
      { idx: si >= 0 ? [1, 2, 6, 5] : [3, 0, 4, 7], side: "end" },
      { idx: co >= 0 ? [2, 3, 7, 6] : [0, 1, 5, 4], side: "side" },
      { idx: [4, 5, 6, 7], side: "top" },
    ]
    const shapes = members
      .map((member, index) => {
        const verts = corners(member).map(project)
        const [x, y, z] = member.origin
        const [w, d, h] = member.size
        const depth = (x + w / 2) * si + (y + d / 2) * co + (z + h / 2) * 0.48
        const faces = defs.map(({ idx, side }) => ({
          side,
          points: idx.map((i) => verts[i].map((n) => n.toFixed(1)).join(",")).join(" "),
        }))
        let joints = ""
        for (let i = 1; i < w; i++) {
          const a = project([x + i, y, z + h]),
            b = project([x + i, y + d, plan ? z : z + h])
          joints += `M${a}L${b}`
        }
        for (let j = 1; j < d; j++) {
          const a = project([x, y + j, z + h]),
            b = project([x + w, y + j, z + h])
          joints += `M${a}L${b}`
        }
        const wire = edges.map(([a, b]) => `M${verts[a]}L${verts[b]}`).join("")
        const tier = member.material === "deck" ? z : Math.floor(z / 2.2) * 2.2 + 0.35
        return { ...member, index, tier, depth, faces, joints, wire, verts }
      })
      .sort((a, b) => a.tier - b.tier || a.depth - b.depth)
    return { shapes, project }
  }, [angle, plan])
  const project = geometry.project
  const annotationPoint = project(
    activeFloor === 3 ? [3.95, 1.85, 8.75] : [4.3, 2.55, activeFloor * 2.2 + 0.35],
  )
  const datum = project([-5, 3, 0])
  const startOrbit = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, angle: orbit, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const moveOrbit = (e: PointerEvent<SVGSVGElement>) => {
    const start = drag.current
    if (!start) return
    const dx = e.clientX - start.x
    if (Math.abs(dx) > 4 || Math.abs(e.clientY - start.y) > 4) start.moved = true
    if (start.moved) setOrbit(Math.round((start.angle + dx * 0.36 + 720) % 360))
  }
  return (
    <figure className="reality-drawing" data-hero-render={reality} aria-label={names[reality]}>
      <div className="drawing-caption">
        <span>BB / FIG. A</span>
        <span>{names[reality]}</span>
      </div>
      <svg
        className="drawing-stage"
        viewBox="0 0 540 362"
        role="img"
        aria-label={`Four-storey stepped frame, ${names[reality]}. Drag horizontally to orbit.`}
        onPointerDown={startOrbit}
        onPointerMove={moveOrbit}
        onPointerUp={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        <defs>
          <pattern id={`${id}-hatch`} width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M-1 1l2 -2M0 5l5 -5M4 6l2 -2" stroke="#645746" strokeWidth=".85" />
          </pattern>
          <pattern id={`${id}-stipple`} width="7" height="6" patternUnits="userSpaceOnUse">
            <path d="M1 2h.9M5 4h.65" stroke="#514a43" strokeWidth=".9" />
          </pattern>
          <pattern id={`${id}-points`} width="4" height="4" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".62" fill="#8be0e3" />
          </pattern>
        </defs>
        <g className="drawing-datum" stroke="currentColor" fill="none">
          <path d="M22 32h16m-8 -8v16M502 32h16m-8 -8v16M22 326h16m-8 -8v16M502 326h16m-8 -8v16" />
          {!isSystem && <path strokeDasharray="8 3 2 3" d="M56 299H486M258 49V332" />}
          {isSystem && (
            <>
              <ellipse cx="259" cy="292" rx="179" ry="50" />
              <ellipse cx="259" cy="292" rx="158" ry="43" strokeDasharray="2 8" />
            </>
          )}
          {Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={`M${78 + i * 32} 323v${i % 3 === 0 ? 7 : 3}`} />
          ))}
        </g>
        {isField && (
          <g className="model-paper-note" transform="translate(57 59) rotate(-6)">
            <rect x="-4" y="-13" width="80" height="21" fill="none" stroke="currentColor" />
            <text>FIELD SET</text>
          </g>
        )}
        {!isField && (
          <g className="model-note">
            <text x="46" y="65">
              {isSystem ? "XYZ / LOCAL" : "A–A"}
            </text>
            <path d="M46 72h35" stroke="currentColor" />
          </g>
        )}
        {plan && (
          <g className="elevation-dimensions" stroke="currentColor" strokeWidth=".8" fill="none">
            <path d="M409 96v205M402 96h14m-14 205h14" />
            {[0, 1, 2, 3, 4].map((f) => {
              const y = 301 - f * 2.2 * 23
              return (
                <g key={f}>
                  <path d={`M397 ${y}h26M407 ${y + 3}l4 -6`} />
                  <text x="430" y={y + 3}>
                    {f === 4 ? "ROOF" : `L${f + 1}`}
                  </text>
                </g>
              )
            })}
            <path d="M129 316h260m-260 -5v10m260 -10v10" />
            <text x="259" y="331" textAnchor="middle">
              10 BAYS
            </text>
          </g>
        )}
        <g strokeLinejoin="round" strokeLinecap="round">
          {geometry.shapes.map((member) => (
            <g
              key={member.index}
              className={`voxel-part voxel-${member.material}`}
              data-floor={member.floor + 1}
            >
              {isSystem ? (
                <>
                  {member.material === "deck" && (
                    <polygon points={member.faces[2].points} fill={`url(#${id}-points)`} opacity=".4" />
                  )}
                  <path
                    d={member.wire}
                    fill="none"
                    stroke={member.floor === activeFloor ? "#a6f2ee" : "#5bb7ca"}
                    strokeWidth={member.floor === activeFloor ? ".95" : ".66"}
                    opacity={member.material === "column" ? ".57" : ".91"}
                  />
                  {member.material === "deck" && (
                    <path
                      d={member.joints}
                      fill="none"
                      stroke="#4f9cab"
                      strokeWidth=".45"
                      strokeDasharray="1 2"
                    />
                  )}
                  {member.verts.map(([cx, cy], i) => (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r={member.material === "deck" ? 1.5 : 0.8}
                      fill={member.floor === activeFloor ? "#d6ef8c" : "#a4edf0"}
                    />
                  ))}
                </>
              ) : (
                <>
                  {member.faces.map(({ side, points }) => (
                    <g key={side}>
                      <polygon points={points} className={`model-face model-${side}`} />
                      {isField && member.material !== "column" && (
                        <polygon
                          points={points}
                          fill={`url(#${id}-${side === "side" ? "hatch" : "stipple"})`}
                          opacity={side === "end" ? 0.3 : 0.7}
                        />
                      )}
                    </g>
                  ))}
                  {(member.material === "deck" || member.material === "core") && (
                    <path d={member.joints} className="model-joints" />
                  )}
                </>
              )}
            </g>
          ))}
        </g>
        {plan && (
          <g stroke="currentColor" strokeWidth=".75" strokeDasharray="3 2" opacity=".6" fill="none">
            {geometry.shapes
              .filter((m) => m.material === "core")
              .map((m) => {
                const [x, y, z] = m.origin,
                  [w, d, h] = m.size
                // Hidden edges of the service spine, read through the front frame.
                const low = project([x, y, z]),
                  high = project([x + w, y + d, z + h])
                const rear = project([x + w * 0.4, y, z]),
                  rearTop = project([x + w * 0.4, y, z + h])
                return <path key={m.index} d={`M${low}L${high}M${rear}L${rearTop}`} />
              })}
          </g>
        )}
        <g className={isField ? "model-paper-note" : "model-note"} fill="none" stroke="currentColor">
          {isField && (
            <path
              fill="none"
              d={`M${annotationPoint[0] - 11} ${annotationPoint[1] - 4}q4 -5 8 -3q6 -7 11 -1q8 -2 9 5q5 4 0 9q-4 7 -9 2q-7 4 -10 -1q-8 1 -9 -6Z`}
            />
          )}
          {!plan && <path d={`M${annotationPoint}L446 ${104 - activeFloor * 10}h38`} fill="none" />}
          <circle
            cx={annotationPoint[0]}
            cy={annotationPoint[1]}
            r={isSystem ? 2 : 1.6}
            fill="currentColor"
          />
          {!plan && (
            <text x="483" y={98 - activeFloor * 10} textAnchor="end" fill="currentColor" stroke="none">
              {isField ? "CHK" : "NODE"} {String(activeFloor + 1).padStart(2, "0")}
            </text>
          )}
        </g>
        {!isField && (
          <g className="model-note">
            <path d={`M${datum}L83 301H52`} fill="none" stroke="currentColor" />
            <text x="47" y="294">
              {isSystem ? "Z = 0" : "± 0.00"}
            </text>
          </g>
        )}
      </svg>
      <div className="drawing-telemetry">
        <span className="drawing-meter" aria-hidden="true">
          {isField ? "✓" : isSystem ? "" : "┼"}
        </span>
        {isField ? (
          <button
            type="button"
            className="drawing-check"
            aria-pressed={reviewed.includes(activeFloor)}
            onClick={() =>
              setReviewed((current) =>
                current.includes(activeFloor)
                  ? current.filter((f) => f !== activeFloor)
                  : [...current, activeFloor],
              )
            }
          >
            {reviewed.includes(activeFloor) ? "UNCHECK" : "CHECK"} F{activeFloor + 1} · {reviewed.length}/4
          </button>
        ) : isSystem ? (
          <span>
            VIEW TIME <SessionDuration />
          </span>
        ) : (
          <span>ELEV. / N.T.S.</span>
        )}
        <div className="drawing-orbit">
          <button type="button" aria-label="Orbit drawing left" onClick={() => setOrbit((orbit + 345) % 360)}>
            ←
          </button>
          <output aria-label="Drawing angle">{String(angle).padStart(3, "0")}°</output>
          <button type="button" aria-label="Orbit drawing right" onClick={() => setOrbit((orbit + 15) % 360)}>
            →
          </button>
        </div>
      </div>
      <nav className="drawing-floors" aria-label="Voxel floor index">
        {floors.map((floor, i) => (
          <button
            key={floor.target}
            data-active={activeFloor === i}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActiveFloor(i)
            }}
            onFocus={() => setActiveFloor(i)}
            onClick={() => {
              setActiveFloor(i)
              onNavigate(floor.target)
            }}
            type="button"
          >
            <span>F{i + 1}</span>
            {floor.name}
          </button>
        ))}
      </nav>
    </figure>
  )
}

export function RealityDivider({ number }: { number: 1 | 2 | 3 | 4 }) {
  const { reality } = useReality()
  return (
    <div className="reality-divider" data-divider={reality} aria-hidden="true">
      <b>{String(number).padStart(2, "0")}</b>
      <i />
      {reality === "plan" ? (
        <span>DRAWING {number} OF 4</span>
      ) : reality === "field" ? (
        <span>FIELD SHEET / {number}</span>
      ) : (
        <span>SECTION [{number - 1}]</span>
      )}
    </div>
  )
}

const plates: Record<string, { name: string; nodes: string[]; note: string }> = {
  "WTH-01": {
    name: "Overhead sequence",
    nodes: [
      "Hood install",
      "Ductwork",
      "Wrap inspection",
      "Second wrap",
      "Fire suppression",
      "Air balance",
      "Combined smoke",
      "Hood final",
    ],
    note: "Overhead work precedes the floor closure.",
  },
  "TRUE-02": {
    name: "Local contract build",
    nodes: [
      "HouseConstitution",
      "TrueMate",
      "TrueMateLedger",
      "SharedExpense",
      "ChoreBounty",
      "WeeklySettlement",
    ],
    note: "Four modules reference the foundation and token.",
  },
  "LAB-01": {
    name: "Bridge scenario",
    nodes: ["Fixed inputs", "Scenario model", "Interactive view"],
    note: "Prototype with simulated inputs.",
  },
  "LAB-02": {
    name: "MindChain origin",
    nodes: ["Python ledger", "Local chain", "API exploration"],
    note: "Legacy prototype. The React interface uses mock state.",
  },
  "LAB-03": {
    name: "Magic City / Miami Yield",
    nodes: ["Contract sketch", "Mock interface", "Simulated flow"],
    note: "Concept. No verified deployment.",
  },
}

function ProofDetail({ id, reality }: { id: string; reality: "plan" | "field" | "systems" }) {
  const field = reality === "field"
  const bridge = id === "LAB-01"
  const overhead = id === "WTH-01"
  // A sheet detail can be marked up in the field or read as a dependency diagram.
  return (
    <g className="proof-detail" stroke="currentColor" fill="none" strokeWidth="1.15" strokeLinejoin="round">
      {overhead ? (
        <>
          <path d="M29 40h366m-366 4h366" strokeWidth="1.5" />
          {Array.from({ length: 30 }, (_, i) => (
            <path key={i} d={`M${31 + i * 12} 44l7 -4`} opacity=".58" strokeWidth=".7" />
          ))}
          <path d="M57 44v19m43 -19v19M147 44v12m49 -12v12m52 -12v12m62 -12v12" />
          <path d="M43 76l6 -12h55l10 12zm7 -1h56M68 64v-9h17v9m-4 -9v-7h30l12 8h220v9H119l-13 -9H86" />
          {[140, 179, 218, 257, 296, 336].map((x) => (
            <path key={x} d={`M${x} 54v13m2 -13v13`} />
          ))}
          <path d="M38 87h341" strokeDasharray="9 3 2 3" opacity=".55" />
          {field && (
            <path
              d="M45 77q10 -4 20 -1t19 0t26 1"
              stroke="var(--plate-highlight)"
              strokeWidth="5"
              style={{ mixBlendMode: "multiply" }}
            />
          )}
        </>
      ) : bridge ? (
        <>
          <path d="M34 72h352m-352 4h352M47 76l-7 11h22l-4 -11m305 0l-3 11h22l-8 -11M113 80l17 -47h5l7 47m-8 -44l42 34m-47 -34l-53 34M275 80l7 -47h5l12 47m-14 -44l-43 34m43 -34l56 34" />
          {[85, 96, 107, 148, 159, 250, 261, 310, 321, 332].map((x, i) => (
            <path d={`M${x} 71v-${8 + (i % 3) * 5}`} key={x} strokeWidth=".7" />
          ))}
          <path
            d="M30 91q12 -3 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0"
            opacity=".5"
          />
        </>
      ) : id === "LAB-03" ? (
        <>
          <path d="M49 39h76l10 10v35H49zm76 0v11h10M57 57h52m-52 8h38m-38 8h46M142 61h53m-5 -3 5 3-5 3" />
          <rect x="202" y="45" width="150" height="34" strokeDasharray="3 3" />
          <text x="277" y="65" textAnchor="middle">
            Simulated transaction
          </text>
          <text x="90" y="99" textAnchor="middle">
            Contract sketch
          </text>
        </>
      ) : (
        <>
          {(id === "LAB-02" ? ["Ledger", "Chain", "API study"] : ["Base", "Token", "Modules"]).map(
            (label, i) => (
              <g transform={`translate(${42 + i * 121},51)`} key={label}>
                <path d="m0 10 30 -12 39 11-30 12zm0 0v8l39 11 30 -12V9M39 21v8" />
                <text x="34" y="43" textAnchor="middle">
                  {label}
                </text>
                {i < 2 && <path d="M74 17h40m-6 -3 6 3-6 3" strokeWidth=".85" />}
              </g>
            ),
          )}
        </>
      )}
      {field && (
        <g stroke="var(--plate-red)" transform="translate(330 25) rotate(-5)">
          <path d="M-5 35l-13 9 4 -5m-4 5 6 -1M-5 35l16 -10h25" />
          <circle cx="38" cy="25" r="8" />
          <text x="38" y="28" textAnchor="middle" style={{ fill: "var(--plate-red)" }}>
            1
          </text>
        </g>
      )}
    </g>
  )
}

function StateDiagram({ id, nodes, name }: { id: string; nodes: string[]; name: string }) {
  const marker = useId().replace(/:/g, "")
  const node = (x: number, y: number, label: string, index: number, width = 163) => (
    <g key={label} transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width={width} height="32" fill="var(--card)" stroke="currentColor" strokeWidth=".8" />
      <path d="M0 8V0h9" fill="none" stroke="#c8e79a" strokeWidth="2" />
      <text x={label.length > 15 ? 3 : 8} y="21" className="state-index">
        {String(index + 1).padStart(2, "0")}
      </text>
      <text x={label.length > 15 ? 20 : 28} y="21" className="state-label">
        {label}
      </text>
    </g>
  )
  const arrow = (d: string, key?: string | number) => (
    <path key={key} d={d} fill="none" stroke="currentColor" strokeWidth="1.1" markerEnd={`url(#${marker})`} />
  )
  const wth = id === "WTH-01"
  const trueMate = id === "TRUE-02"
  const viewHeight = wth ? 252 : trueMate ? 260 : 216
  return (
    <svg viewBox={`0 0 420 ${viewHeight}`} role="img" aria-label={name}>
      <defs>
        <marker
          id={marker}
          viewBox="0 0 6 6"
          refX="5"
          refY="3"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0 0l6 3-6 3 2-3Z" fill="currentColor" />
        </marker>
      </defs>
      <text x="20" y="22" className="proof-heading">
        {name}
      </text>
      {wth ? (
        <>
          {nodes.map((label, i) => {
            const row = Math.floor(i / 2)
            const col = row % 2 ? 1 - (i % 2) : i % 2
            return node(col ? 229 : 22, 37 + row * 47, label, i, 169)
          })}
          {arrow("M191 53h36")}
          {arrow("M314 70v12")}
          {arrow("M229 100h-36")}
          {arrow("M107 117v12")}
          {arrow("M191 147h36")}
          {arrow("M314 164v12")}
          {arrow("M229 194h-36")}
          <path d="M107 210v16h123" fill="none" stroke="#bedf8a" strokeWidth="1" />
          <circle cx="230" cy="226" r="2" fill="#bedf8a" />
          <text x="239" y="230" className="state-output">
            Release floor work
          </text>
        </>
      ) : trueMate ? (
        <>
          {node(14, 38, nodes[0], 0, 186)}
          {node(229, 38, nodes[1], 1, 165)}
          {arrow("M200 54h27")}
          <path d="M104 70v18h207V70M104 88v145" fill="none" stroke="currentColor" strokeWidth="1" />
          <text x="119" y="105" className="state-index">
            SHARED DEPENDENCIES
          </text>
          {nodes.slice(2).map((label, i) => (
            <g key={label}>
              {arrow(`M104 ${129 + i * 35}h44`)}
              <circle cx="104" cy={129 + i * 35} r="2" fill="#bedf8a" />
              {node(150, 113 + i * 35, label, i + 2, 206)}
            </g>
          ))}
        </>
      ) : (
        <>
          {nodes.map((label, i) => (
            <g key={label}>
              {node(54, 39 + i * 54, label, i, 205)}
              <text x="282" y={59 + i * 54} className="state-index">
                {["INPUT", "PROCESS", "OUTPUT"][i]}
              </text>
              {i < 2 && arrow(`M91 ${71 + i * 54}v20`)}
            </g>
          ))}
        </>
      )}
    </svg>
  )
}

export function RealityProofPlate({ id }: { id: string }) {
  const { reality } = useReality()
  const plate = plates[id]
  if (!plate) return null
  const systems = reality === "systems",
    field = reality === "field"
  const pts = plate.nodes.map((_, i) => {
    const column = plate.nodes.length <= 3 ? 0 : i % 2
    return { x: column === 0 ? 29 : 231, y: 114 + (plate.nodes.length <= 3 ? i : Math.floor(i / 2)) * 38 }
  })
  const h = pts[pts.length - 1].y + 34
  const issue = id === "WTH-01" ? 2 : id === "TRUE-02" ? 3 : 0
  return (
    <figure className="reality-proof-plate" data-proof-render={reality} aria-label={plate.name}>
      <figcaption>
        <b>{id}</b>
        <span>{field ? "FIELD MARKUP" : systems ? "DEPENDENCY VIEW" : "DRAWING REGISTER"}</span>
      </figcaption>
      {systems ? (
        <StateDiagram id={id} name={plate.name} nodes={plate.nodes} />
      ) : (
        <svg viewBox={`0 0 420 ${h}`} role="img" aria-label={plate.name}>
          <g fill="none" stroke="currentColor" strokeWidth=".75" opacity=".45">
            <path d={cross(9, 10, 4) + cross(411, 10, 4) + cross(9, h - 10, 4) + cross(411, h - 10, 4)} />
          </g>
          <text x="28" y="22" className="proof-heading">
            {plate.name}
          </text>
          <ProofDetail id={id} reality={reality} />
          {plate.nodes.map((name, i) => {
            const { x, y } = pts[i]
            return (
              <g key={name}>
                {field ? (
                  <>
                    {i === issue && (
                      <>
                        <path
                          d={`M${x - 4} ${y + 3}l${Math.min(137, name.length * 7.5)} -2`}
                          stroke="var(--plate-highlight)"
                          strokeWidth="7"
                        />
                        <path
                          d={`M${x - 18} ${y + 1}l5 -12 5 12z`}
                          fill="none"
                          stroke="var(--plate-red)"
                          strokeWidth="1.3"
                        />
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <circle cx={x - 11} cy={y - 3} r="5" fill="none" stroke="currentColor" strokeWidth=".8" />
                    <path d={`M${x - 13} ${y - 3}h4`} stroke="currentColor" />
                  </>
                )}
                <text x={x + 2} y={y} className="proof-node">
                  {name}
                </text>
                <text
                  x={x + 2}
                  y={y + 12}
                  className="proof-id"
                >{`${field ? "REF." : "ITEM"} ${String(i + 1).padStart(2, "0")}`}</text>
              </g>
            )
          })}
        </svg>
      )}
      <p>
        {field && <b className="revision-ref">△ 1 </b>}
        {field && id === "WTH-01"
          ? "Clear the wrap inspection before scheduling the second wrap."
          : field && id === "TRUE-02"
            ? "SharedExpense verification comes from local tests."
            : plate.note}
      </p>
    </figure>
  )
}
