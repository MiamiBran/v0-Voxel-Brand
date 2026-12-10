"use client"

import { useId, Fragment } from "react"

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

export function ConstructionElevation({ systems }: { systems: boolean }) {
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
          d="M695 226V45h9v181M699 45V16l-6 24h13l-7 -24M699 17l-126 25m126 -25l55 25M562 42h210v7H562zM581 49v44m4 -44v44m-9 6l8 -7l9 7m-25 0h34v4h-34z"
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
        return (
          <g key={x} stroke="currentColor" fill="none">
            {!systems && (
              <rect
                x={x}
                y={y}
                width={w}
                height={yBase - y}
                fill={`url(#${prefix}-dots-${i % 3 === 0 ? 6 : 3})`}
                opacity=".55"
              />
            )}
            {Array.from({ length: floors + 1 }, (_, f) => {
              const yy = yBase - f * floorHeight
              return (
                <Fragment key={f}>
                  <path d={`M${x - 2} ${yy}h${w + 4}`} strokeWidth={systems ? 1.2 : 2.1} />
                  {f > 0 && <path d={`M${x - 2} ${yy + 3.5}h${w + 4}`} strokeWidth=".8" />}
                  {Array.from({ length: bays }, (_, c) => {
                    const xx = x + c * bay
                    if (f === floors) return null
                    return systems ? (
                      <g key={c}>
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
                        x={xx + 3}
                        y={yy - floorHeight + 6}
                        width={bay - 6}
                        height="8"
                        strokeWidth=".8"
                        fill={`url(#${prefix}-dots-6)`}
                      />
                    )
                  })}
                </Fragment>
              )
            })}
            {Array.from({ length: bays + 1 }, (_, c) => (
              <path
                key={c}
                d={`M${x + c * bay} ${y - (i === 7 ? 5 : 0)}V${yBase}`}
                strokeWidth={systems ? 1 : 1.6}
              />
            ))}
          </g>
        )
      })}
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
