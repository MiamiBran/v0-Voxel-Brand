"use client"

import { useId, useState, type CSSProperties } from "react"
import { readProofView, updateProofView } from "./proof-address"
import { useReality } from "./reality-provider"
import "./reality-assets.css"

function cross(x: number, y: number, radius: number) {
  return `M${x - radius} ${y}h${radius * 2}m${-radius} ${-radius}v${radius * 2}`
}

export function RealityDivider({ number }: { number: 1 | 2 | 3 | 4 }) {
  const { reality } = useReality()
  return (
    <div className="reality-divider" data-divider={reality} aria-hidden="true">
      <b>{String(number).padStart(2, "0")}</b>
      <i />
    </div>
  )
}

const plates: Record<string, { name: string; nodes: string[]; note?: string }> = {
  "WTH-01": {
    name: "Overhead sequence",
    nodes: [
      "Hood install",
      "Ductwork",
      "Light test and first wrap inspection",
      "Second wrap",
      "Fire suppression",
      "Air balance",
      "Combined smoke",
      "Hood final",
    ],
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

function ProofDetail({ id, reality, showRedline = true }: { id: string; reality: "plan" | "field" | "systems"; showRedline?: boolean }) {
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
      {field && showRedline && (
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
  const node = (x: number, y: number, label: string, index: number, width = 163, lines?: [string, string]) => {
    const compact = label.length > 15
    const textX = compact ? 20 : 28
    return (
      <g key={label} className="proof-reading-node" style={{ "--stage": index } as CSSProperties} transform={`translate(${x} ${lines ? y - 4 : y})`}>
        <rect x="0" y="0" width={width} height={lines ? 40 : 32} fill="var(--card)" stroke="currentColor" strokeWidth=".8" />
        <path d="M0 8V0h9" fill="none" stroke="#c8e79a" strokeWidth="2" />
        <text x={compact ? 3 : 8} y={lines ? 25 : 21} className="state-index">
          {String(index + 1).padStart(2, "0")}
        </text>
        <text x={textX} y={lines ? 18 : 21} className="state-label">
          {lines ? <>{lines[0]}<tspan x={textX} dy="14">{lines[1]}</tspan></> : label}
        </text>
      </g>
    )
  }
  const arrow = (d: string, key?: string | number) => (
    <path key={key} d={d} fill="none" stroke="currentColor" strokeWidth="1.1" markerEnd={`url(#${marker})`} />
  )
  const wth = id === "WTH-01"
  const trueMate = id === "TRUE-02"
  const viewHeight = wth ? 252 : trueMate ? 260 : 216
  return (
    <svg viewBox={`0 0 420 ${viewHeight}`} role="img" aria-label={name} aria-describedby={wth ? marker + "-order" : undefined}>
      {wth && <desc id={marker + "-order"}>{nodes.join(", ")}. Release floor work after hood final.</desc>}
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
            return node(col ? 229 : 22, 37 + row * 47, label, i, 169, i === 2 ? ["Light test", "Wrap inspection"] : undefined)
          })}
          {arrow("M191 53h36")}
          {arrow("M314 70v8")}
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

function LinkedDetail({ id, systems, field }: { id: string; systems: boolean; field: boolean }) {
  const software = id === "TRUE-02"
  const heading = software ? "Large shared expense" : "Polishing and air balance"
  return <div className="proof-inset" data-inset={systems ? "systems" : field ? "field" : "plan"}>
    <h4>{heading}</h4>
    {software ? <ol className="expense-flow" aria-label="Expense approval sequence">
      <li><small>01 / PROPOSE</small><strong>Large expense</strong></li>
      <li><small>02 / CHECK</small><strong>Majority approval</strong></li>
      <li><small>03 / RELEASE</small><strong>Settle expense</strong></li>
    </ol> : <table className="week-drawing" aria-label={heading}>
      <thead>
        <tr><td /><th scope="col">Week A</th><th scope="col">Week B</th></tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Air balance</th>
          <td data-scheduled><span aria-hidden="true">●</span><span className="sr-only">Scheduled</span></td>
          <td><span aria-hidden="true">—</span><span className="sr-only">Unscheduled</span></td>
        </tr>
        <tr>
          <th scope="row">Concrete polish</th>
          <td><span aria-hidden="true">—</span><span className="sr-only">Unscheduled</span></td>
          <td data-scheduled><span aria-hidden="true">●</span><span className="sr-only">Scheduled</span></td>
        </tr>
      </tbody>
    </table>}
    <p>{software ? systems ? "SharedExpense waits for the approval threshold before settlement." : field ? "The local test checks that a large expense waits for majority approval before settling." : "One roommate proposes the expense. The household must approve it before it can settle."
      : systems ? "The two operations require separate weeks. Overlap violates the dust exclusion." : field ? "Polishing dust interferes with the air-balance test. Separate the windows when marking up the schedule." : "Two illustrative weeks show the separation. The actual job dates remain private."}</p>
  </div>
}

function WorkProofPreview({ id, reality }: { id: string; reality: "plan" | "field" | "systems" }) {
  const handoff = id === "WTH-01"
  const description = handoff ? "Floor access begins after the hood final inspection." : "Local test: one of three approvals leaves the expense pending. Two of three settles it."

  return (
    <figure className="reality-proof-plate work-proof-preview" data-proof-render={reality} data-plate={id} aria-label={description}>
      <svg viewBox="0 0 420 154" aria-hidden="true">
        <path d={cross(10, 10, 3) + cross(410, 10, 3) + cross(10, 144, 3) + cross(410, 144, 3)} fill="none" stroke="currentColor" opacity=".45" />
        {handoff ? (
          <>
            <text x="29" y="24" className="proof-heading">Kitchen section · Floor release</text>
            <ProofDetail id={id} reality={reality} showRedline={false} />
            <path d="M29 108H198m0-9v18" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M198 108H388m-6 -4 6 4-6 4" fill="none" stroke="var(--reality-accent)" strokeWidth="2" />
            <circle cx="198" cy="108" r="3" fill="var(--card)" stroke="currentColor" />
            <text x="29" y="132" className="proof-node">Overhead</text>
            <text x="198" y="132" textAnchor="middle" className="proof-node">Hood final</text>
            <text x="388" y="132" textAnchor="end" className="proof-node">Floor access</text>
          </>
        ) : (
          <>
            <text x="29" y="24" className="proof-heading">Shared expense approvals</text>
            <path d="M29 43h136m89 0h137M29 117h136m89 0h137" fill="none" stroke="currentColor" opacity=".38" />
            <path d="M176 76h67m-7-4 7 4-7 4" fill="none" stroke="var(--reality-accent)" strokeWidth="2" />
            <text x="29" y="86" className="work-proof-preview__value">1 of 3</text>
            <text x="254" y="86" className="work-proof-preview__value">2 of 3</text>
            <text x="29" y="107" className="proof-node">Pending</text>
            <text x="254" y="107" className="proof-node">Settled</text>
          </>
        )}
      </svg>
    </figure>
  )
}

function OverheadSequence({ field, open, onToggle }: {
  field: boolean
  open: boolean
  onToggle: (open: boolean) => void
}) {
  const fieldHold = 2
  const steps = plates["WTH-01"].nodes

  return (
    <div className="overhead-sequence">
      <svg viewBox="0 25 420 73" role="img" aria-label="Kitchen hood and ductwork beneath the overhead deck">
        <path d={cross(10, 35, 3) + cross(410, 35, 3)} fill="none" stroke="currentColor" opacity=".45" />
        <ProofDetail id="WTH-01" reality={field ? "field" : "plan"} />
      </svg>
      <details open={open} onToggle={event => onToggle(event.currentTarget.open)}>
        <summary>Read the {steps.length} overhead steps</summary>
        <ol role="list" aria-label="Overhead steps before floor release">
          {steps.map((label, index) => (
            <li key={label}>
              <span className="overhead-sequence__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span>{field && index === fieldHold ? <mark>{label}</mark> : label}</span>
            </li>
          ))}
        </ol>
      </details>
    </div>
  )
}

function ProofPlateDrawing({ id, preview, caption }: { id: string; preview?: boolean; caption?: string }) {
  const [inset, setInset] = useState(() => !preview && Boolean(readProofView().alternatePlates?.[id]))
  const [sequenceOpen, setSequenceOpen] = useState(() => !preview && readProofView().overheadSequenceOpen === true)
  const { reality } = useReality()
  const plate = plates[id]
  if (!plate) return null
  const hasDetail = id === "WTH-01" || id === "TRUE-02"
  if (hasDetail && preview) return <WorkProofPreview id={id} reality={reality} />
  const alternateLabel = id === "TRUE-02" ? "Expense approval" : "Dust exclusion"
  const drawingName = hasDetail && inset ? alternateLabel : plate.name
  const systems = reality === "systems",
    field = reality === "field"
  const pts = plate.nodes.map((_, i) => {
    const column = plate.nodes.length <= 3 ? 0 : i % 2
    return { x: column === 0 ? 29 : 231, y: 114 + (plate.nodes.length <= 3 ? i : Math.floor(i / 2)) * 38 }
  })
  const h = pts[pts.length - 1].y + 34
  const issue = id === "TRUE-02" ? 3 : 0
  function choosePlate(alternate: boolean) {
    updateProofView({ alternatePlates: { ...readProofView().alternatePlates, [id]: alternate } })
    setInset(alternate)
  }
  function toggleSequence(open: boolean) {
    if (open === sequenceOpen) return
    setSequenceOpen(open)
    updateProofView({ overheadSequenceOpen: open })
  }
  return (
    <figure className="reality-proof-plate" data-proof-render={reality} data-plate={id} aria-label={caption ? caption + " · " + drawingName : drawingName}>
      {!preview && <figcaption>
        <b>{caption ?? id}</b>
        <span>{field ? "FIELD MARKUP" : systems ? "DEPENDENCY VIEW" : "DRAWING REGISTER"}</span>
      </figcaption>}
      {hasDetail && !preview && <div className="proof-view-picker" role="group" aria-label={plate.name + " drawings"}>
        <button type="button" aria-pressed={!inset} onClick={() => choosePlate(false)}>{id === "WTH-01" ? "Overhead sequence" : "Contract map"}</button>
        <button type="button" aria-pressed={inset} onClick={() => choosePlate(true)}>{alternateLabel}</button>
      </div>}
      {hasDetail && inset ? <LinkedDetail id={id} systems={systems} field={field} /> : systems ? (
        <StateDiagram id={id} name={plate.name} nodes={plate.nodes} />
      ) : id === "WTH-01" ? (
        <OverheadSequence field={field} open={sequenceOpen} onToggle={toggleSequence} />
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
              <g key={name} className="proof-reading-node" style={{ "--stage": i } as CSSProperties}>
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
                    <circle className="register-point" cx={x - 11} cy={y - 3} r="5" fill="none" stroke="currentColor" strokeWidth=".8" />
                    <path d={`M${x - 13} ${y - 3}h4`} stroke="currentColor" />
                  </>
                )}
                {field && <path className="field-reader" d={`M${x} ${y + 3}h${Math.min(132, name.length * 7)}`} stroke="var(--plate-red)" strokeWidth="1" />}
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
      {(plate.note || field || inset) && <p>
        {field && !inset && <b className="revision-ref">△ 1 </b>}
        {inset && id === "TRUE-02" ? <><span>Local test · SharedExpense.t.sol</span><code className="proof-test-name">testLargeExpenseWaitsForMajorityApprovalThenSettles()</code></>
          : inset && id === "WTH-01" ? "C-02 · Reconstructed from private field notes."
          : field && id === "WTH-01"
          ? "Hold the second wrap until the light test and first wrap inspection are clear."
          : field && id === "TRUE-02"
            ? "Local Foundry run · December 10, 2026. All 47 tests passed across five suites."
            : plate.note}
      </p>}
    </figure>
  )
}


export function RealityProofPlate({ id, preview, caption }: { id: string; preview?: boolean; caption?: string }) {
  return <ProofPlateDrawing key={id} id={id} preview={preview} caption={caption} />
}
