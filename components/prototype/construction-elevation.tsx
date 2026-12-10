"use client"

import { useId, Fragment, type CSSProperties } from "react"

// A shared skyline survey. System mode strips the walls back to the frame.
const blocks = [
  { x: -48, bays: 7, floors: 2, bay: 18 },
  { x: 81, bays: 5, floors: 3, bay: 15 },
  { x: 169, bays: 8, floors: 2, bay: 17 },
  { x: 315, bays: 3, floors: 4, bay: 16 },
  { x: 387, bays: 5, floors: 2, bay: 14 },
  { x: 468, bays: 7, floors: 4, bay: 18 },
  { x: 606, bays: 6, floors: 3, bay: 18 },
  { x: 735, bays: 5, floors: 6, bay: 23 },
  { x: 854, bays: 4, floors: 4, bay: 23 },
  { x: 965, bays: 6, floors: 2, bay: 18 },
  { x: 1090, bays: 6, floors: 3, bay: 21 },
  { x: 1227, bays: 6, floors: 2, bay: 19 },
]
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function LoadPath() {
  // Roof reactions descend through the column, brace and footing of this bay.
  const route = "M606 169H660V188L642 207V227"
  return (
    <g className="section-force" fill="none" stroke="currentColor">
      <g className="section-load-arrows" strokeWidth="1.4">
        {[610, 624, 638, 652].map(x => (
          <path key={x} d={`M${x} 149v14m-3 -4l3 4 3 -4`} />
        ))}
      </g>
      <path className="load-ghost" d={route} strokeWidth="6" opacity=".17" />
      <path className="load-trace" d={route} pathLength="1" strokeWidth="2.5" />
      <path className="load-packet" d={route} pathLength="1" strokeWidth="4.5" />
      <g className="section-footing">
        <path d="M635 226h14l5 5h-24z" fill="currentColor" />
        <path d="M635 233l-3 3m9 -3l-3 3m9 -3l-3 3m9 -3l-3 3" />
      </g>
      <g className="section-caption">
        <path d="M614 145l-13 -16h-63" strokeWidth=".9" />
        <text x="538" y="124" stroke="none" fill="currentColor">ROOF LOAD</text>
      </g>
    </g>
  )
}

function RoofProfile({ x, y, bays, bay, index, pattern, systems }: {
  x: number; y: number; bays: number; bay: number; index: number; pattern: string; systems: boolean
}) {
  if (index % 3 === 1 && index !== 7) {
    // North-light fabrication sheds: a glazed vertical face and a sloped roof per pair of bays.
    return (
      <g className="roof-profile">
        {Array.from({ length: Math.floor(bays / 2) }, (_, n) => (
          <path key={n} d={`M${x + n * 2 * bay} ${y}l${2 * bay} -13v13z`}
            fill={systems ? "none" : pattern} strokeWidth="1.05" />
        ))}
      </g>
    )
  }
  if (index === 5 || index === 7 || index === 8) {
    const first = x + bay
    const width = bay * (index === 7 ? 3 : 2)
    const rise = index === 7 ? 24 : 11
    return (
      <g className="roof-profile" strokeWidth="1.05">
        <path d={`M${first} ${y}v-${rise}h${width}v${rise}m-${bay} 0v-${rise}`} />
        <path d={`M${first} ${y}l${bay} -${rise}l${bay} ${rise}`} />
        {index === 7 && <path d={`M${first - 3} ${y - rise - 2}h${width + 6}`} strokeWidth="2" />}
      </g>
    )
  }
  return null
}

function DimensionString() {
  return (
    <g className="erection-dim" stroke="currentColor" fill="none" strokeWidth=".8">
      <path className="dimension-ink" pathLength="1" d="M642 161v-19m0 5h36m0 -5v19M639 150l6 -6m30 6l6 -6"/>
      <text x="660" y="139" textAnchor="middle" fill="currentColor" stroke="none">48′–0″</text>
    </g>
  )
}

function Hoist() {
  return (
    <g transform="translate(574 49)" className="erection-hoist">
      <g className="erection-trolley">
        <rect x="-6" y="-2" width="12" height="6" fill="currentColor" />
        <path className="erection-cable" d="M-1.6 2v69m3.2 -69v69" strokeWidth="1" />
        <g className="erection-hook">
          <rect x="-2.7" width="5.4" height="4" fill="currentColor" />
          <path d="M0 3q-2 6 2 4" strokeWidth="1.5" />
        </g>
        <g className="erection-pick">
          <path className="erection-slings" d="M-14 13l14 -9 14 9" />
          <path d="M-18 13h36v2h-2v2h2v2h-36v-2h2v-2h-2z" fill="var(--reality-accent)" stroke="currentColor" strokeWidth="1"/>
        </g>
      </g>
    </g>
  )
}

export function ConstructionElevation({ systems, erection = false }: { systems: boolean; erection?: boolean }) {
  const prefix = useId().replace(/:/g, "")
  const yBase = 226
  const floorHeight = 19
  return (
    <svg
      className="construction-elevation"
      data-horizon={systems ? "x-ray" : "elevation"}
      viewBox="0 0 1280 260"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label={
        systems
          ? "X-ray structural frames across the construction horizon"
          : erection
            ? "Illustrative construction elevation. The crane sets a beam across a 48-foot opening in the unfinished frame."
            : "Dithered drawing of the construction horizon in elevation"
      }
    >
      <defs>
        {[3, 6, 10].map((n) => (
          <pattern id={`${prefix}-dots-${n}`} key={n} width="8" height="8" patternUnits="userSpaceOnUse">
            {bayer.map((b, i) =>
              b < n ? (
                <rect
                  key={i}
                  x={(i % 4) * 2}
                  y={Math.floor(i / 4) * 2}
                  width="2"
                  height="2"
                  fill="currentColor"
                />
              ) : null,
            )}
          </pattern>
        ))}
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth=".65" opacity={systems ? ".29" : ".22"}>
        {[0, 1, 2, 3, 4, 5, 6].map((f) => (
          <path
            key={f}
            d={`M0 ${yBase - f * floorHeight}h1280`}
            strokeDasharray={systems ? "3 8" : "12 4 2 4"}
          />
        ))}
      </g>
      <g className="site-crane" stroke="currentColor" fill="none">
        <path
          d="M695 226V45h9v181M699 45V16l-6 24h13l-7 -24M699 17l-126 25m126 -25l55 25M562 42h210v7H562z"
          strokeWidth="1.6"
        />
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M695 ${45 + i * 12}l9 12h-9l9 -12`} strokeWidth=".8" />
        ))}
        {Array.from({ length: 21 }, (_, i) => (
          <path key={i} d={`M${562 + i * 10} 49l5 -7l5 7`} strokeWidth=".9" />
        ))}
        <path d="M689 53h12v14h-12zM742 39h21v13h-21z" fill={`url(#${prefix}-dots-10)`} />
      </g>
      {blocks.map(({ x, bays, floors, bay }, i) => {
        const w = bays * bay,
          y = yBase - floors * floorHeight
        const openFrame = erection && i === 6
        const cladding = `url(#${prefix}-dots-${i % 3 === 0 ? 6 : 3})`
        return (
          <g key={x} className="horizon-building" stroke="currentColor" fill="none"
            style={{ "--build-delay": `${Math.abs(i - 6) * 0.12}s` } as CSSProperties}>
            {!systems && (
              <path className="elevation-cladding"
                d={openFrame ? "M606 169h36v19h36v-19h36v57H606Z" : `M${x} ${y}h${w}V${yBase}H${x}Z`}
                stroke="none" fill={cladding} opacity=".55"/>
            )}
            {Array.from({ length: floors + 1 }, (_, f) => {
              const yy = yBase - f * floorHeight
              // The erection lift fills this opening at the top of the highlighted frame.
              const roofRun = openFrame && f === floors ? "h38m36 0h38" : `h${w + 4}`
              return (
                <Fragment key={f}>
                  <path className="elevation-slab" pathLength="1" d={`M${x - 2} ${yy}${roofRun}`} strokeWidth={systems ? 1.2 : 2.1} />
                  {f > 0 && <path className="elevation-slab" pathLength="1" d={`M${x - 2} ${yy + 3.5}${roofRun}`} strokeWidth=".8" />}
                  {Array.from({ length: bays }, (_, c) => {
                    const xx = x + c * bay
                    if (f === floors || (openFrame && f === floors - 1 && (c === 2 || c === 3))) return null
                    if (!systems && i === 7 && f >= floors - 2) {
                      return (c + f) % 2 === 0
                        ? <path key={c} className="elevation-slab" pathLength="1"
                            d={`M${xx} ${yy}l${bay} -${floorHeight}`} strokeWidth=".9"/>
                        : null
                    }
                    return systems ? (
                      <g key={c} className="section-braces">
                        <path
                          d={`M${xx} ${yy}l${bay} -${floorHeight}m-${bay} 0l${bay} ${floorHeight}`}
                          opacity={(c + f) % 3 === 0 ? 0.72 : 0.25}
                        />
                        <rect
                          x={xx - 1.4}
                          y={yy - 1.4}
                          width="2.8"
                          height="2.8"
                          fill="var(--horizon-node)"
                          stroke="none"
                        />
                      </g>
                    ) : (
                      <rect
                        key={c}
                        className="elevation-cladding"
                        x={xx + 3}
                        y={yy - floorHeight + 6}
                        width={i % 3 === 1 ? bay - 3 : bay - 7}
                        height={i % 3 === 1 ? 4 : 8}
                        strokeWidth=".8"
                        fill={`url(#${prefix}-dots-${i % 3 === 1 ? 10 : 3})`}
                      />
                    )
                  })}
                </Fragment>
              )
            })}
            {Array.from({ length: bays + 1 }, (_, c) => (
              <path
                key={c}
                className="elevation-column" pathLength="1"
                d={`M${x + c * bay} ${yBase}V${openFrame && c === 3 ? y + floorHeight : y - (i === 7 ? 5 : 0)}`}
                strokeWidth={systems ? 1 : 1.6}
              />
            ))}
            <RoofProfile x={x} y={y} bays={bays} bay={bay} index={i}
              systems={systems} pattern={`url(#${prefix}-dots-3)`} />
          </g>
        )
      })}
      {systems && <LoadPath />}
      {erection && <g fill="none" stroke="currentColor"><Hoist /><DimensionString /></g>}
      <path d="M0 226h1280" stroke="currentColor" strokeWidth="1.8" />
      <rect x="0" y="228" width="1280" height="9" fill={`url(#${prefix}-dots-3)`} opacity=".68" />
      {Array.from({ length: 33 }, (_, i) => (
        <g key={i} opacity=".7">
          <path d={`M${i * 40} 237v${i % 4 ? 3 : 7}`} stroke="currentColor" />
          {i % 4 === 0 && (
            <text x={i * 40 + 4} y="250" fontSize="8" fill="currentColor">
              {systems ? `X${i * 4}` : `${String.fromCharCode(65 + i / 4)}`}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}
