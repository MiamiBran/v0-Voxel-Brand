import { useId } from "react"
import { PlanFloor } from "../variations/drawings"

// One unit is 1/21 of a tile. Keep the two slopes of Plan's pink floor.
type Point = [number, number, number]
const point = (x: number, y: number, z: number) => [x + y, (21 * y - 16 * x) / 68 - z]
const line = (...points: Point[]) => "M" + points.map(p => point(...p).join(",")).join(" ")
const face = (...points: Point[]) => line(...points) + "Z"
const at = (x: number, y: number, z: number) => `translate(${point(x, y, z)})`
const along = "matrix(1 -.235294 0 1 0 0)"
const across = "matrix(1 .308824 0 1 0 0)"
const flat = "matrix(1 -.235294 1 .308824 0 0)"
const ticks = (n: number) => Array.from({ length: n }, (_, i) => i)
const steel = ["#fff9e9", "#f4e4c5", "#dfcca6"]
const brass = ["#fff0b4", "#ffd168", "#ec9f26"]
const trim = ["#a8997d", "#9d8b70", "#695b4d"]
const rose = ["#ffdde5", "#f8aabe", "#e384a2"]

function block(x: number, y: number, z: number, w: number, d: number, h: number, palette = steel) {
  const [top, side, front] = palette
  return (
    <g transform={at(x, y, z + h)}>
      <path fill={side} d={face([0, 0, 0], [0, d, 0], [0, d, -h], [0, 0, -h])} />
      <path fill={front} d={face([0, d, 0], [w, d, 0], [w, d, -h], [0, d, -h])} />
      <path fill={top} d={face([0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0])} />
    </g>
  )
}

function Floor({ hatch }: { hatch: string }) {
  return (
    <g stroke="#a32751">
      <g transform="scale(1.23529411765)"><PlanFloor /></g>
      <g className="kitchen-infill">
        {ticks(3).map(row => (
          <g key={row}>
            {ticks(4).map(col => (
              <g key={col}>{block(126 + 21 * col, 63 + 21 * row, -17, 21, 21, 17, rose)}</g>
            ))}
          </g>
        ))}
      </g>
      <g className="kitchen-bay">
        <g className="kitchen-access kitchen-hatch">
          <path fill={hatch} stroke="#a32751" strokeWidth="1.5" d={face([105, 84, 0], [189, 84, 0], [189, 189, 0], [105, 189, 0])} />
          <path transform={at(105, 189, 0)} fill="#d03966" d="M0 0l84-19.76v18L0 18Z" />
        </g>
        <g className="kitchen-access bay-tiles">
          {ticks(5).map(row => (
            <g key={row} className="bay-row">
              {ticks(4).map(col => (
                <g key={col}>
                  {block(168 - 21 * col, 84 + 21 * row, -16, 21, 21, 16, brass)}
                </g>
              ))}
            </g>
          ))}
        </g>
        <g className="kitchen-clear" stroke="#075643" fill="#abedd4">
          <path d={face([105, 84, 0], [189, 84, 0], [189, 189, 0], [105, 189, 0])} />
          <path transform={at(105, 189, 0)} fill="#207158" d="M0 0l84-19.76v18L0 18Z" />
          <path transform={flat} d="M147 174V108m-18 18 18-18 18 18" strokeWidth="5" fill="none" />
        </g>
      </g>
      <g className="kitchen-fittings">
        <path fill="#962549" stroke="none" opacity=".16" transform={flat} d="M23 14h168v75H23zM217 13h90v143h-90z" />
      </g>
    </g>
  )
}

function WashStation() {
  return (
    <g transform={at(237, 17, 0)}>
      {block(57, 0, 0, 6, 6, 60)}
      {block(2, 2, 13, 59, 124, 4)}
      {block(0, 0, 0, 6, 6, 60)}
      {block(57, 122, 0, 6, 6, 60)}
      {block(0, 122, 0, 6, 6, 60)}
      {block(-3, -3, 53, 69, 134, 8)}
      {block(60, -3, 61, 6, 134, 13)}
      <g transform={at(0, 0, 61)}>
        <g transform={flat} strokeWidth="1.35">
          {[5, 48].map(y => (
            <g key={y}>
              <rect x="7" y={y} width="46" height="39" rx="6" fill="#7e735f" />
              <rect x="8" y={y + 5} width="40" height="33" rx="5" fill="#d8cbb1" />
              <circle cx="26" cy={y + 22} r="3.5" fill="#8c7f69" />
            </g>
          ))}
          {ticks(6).map(i => <path key={i} d={`M9 ${95 + 5 * i}h41`} strokeWidth=".9" />)}
        </g>
        <g transform={at(56, 44, 0)}>
          <path d="M0 0v-20c0-21-25-16-25-2v8" strokeWidth="5" />
          <path d="M0 0v-20c0-21-25-16-25-2v8" stroke="#fff9ee" strokeWidth="2.5" />
          {block(-3, -4, 0, 6, 7, 6)}
        </g>
      </g>
    </g>
  )
}

function Range() {
  return (
    <g transform={at(35, 19, 0)}>
      {[1, 76, 143].map(x => (
        <g key={x}>
          {block(x, 1, 0, 6, 6, 9, trim)}
          {block(x, 58, 0, 6, 6, 9, trim)}
        </g>
      ))}
      {block(0, 0, 8, 150, 65, 53)}
      <g transform={at(0, 65, 60)}>
        <g transform={along}>
          {[0, 75].map(x => (
            <g key={x} transform={`translate(${x} 0)`}>
              <rect width="75" height="50" fill="#f2e4c5" />
              <rect width="75" height="14" fill="#867763" />
              {[8, 23, 38, 53].map(dx => <circle key={dx} cx={dx} cy="7" r="4" fill="#fff5dc" />)}
              <circle cx="67" cy="7" r="2.6" fill="#ff681a" />
              <rect x="8" y="20" width="58" height="25" rx="2" fill="#726859" />
              <path d="M14 40h46M14 36h46" stroke="#d0c4ac" strokeWidth=".7" />
              <rect x="5" y="18" width="65" height="5" rx="1" fill="#fff9e9" />
            </g>
          ))}
        </g>
      </g>
      <g transform={at(0, 0, 61)}>
        <g transform={across} strokeWidth=".8">
          {ticks(6).map(i => <path key={i} d={`M10 ${9 + i * 3.3}h42`} />)}
        </g>
      </g>
      {block(-3, -3, 61, 156, 70, 5)}
      {block(-3, -3, 66, 156, 5, 10)}
      <g transform={at(0, 0, 66)}>
        <g transform={flat} strokeWidth="1.45">
          <rect x="2" y="5" width="146" height="57" fill="#c4b393" />
          {ticks(4).map(i => (
            <g key={i} transform={`translate(${20 + i * 36} 0)`}>
              <path d="M-18 5v57M-18 34h36" />
              {[19, 48].map(cy => (
                <g key={cy}>
                  <circle cy={cy} r="11.5" fill="#625646" />
                  <circle cy={cy} r="6" fill="#e9ddbc" />
                </g>
              ))}
            </g>
          ))}
        </g>
      </g>
    </g>
  )
}

function Hood() {
  return (
    <g>
      {block(18, 7, 124, 189, 92, 4, trim)}
      {block(20, 9, 128, 185, 88, 19)}
      <g transform={at(20, 97, 146)}>
        <g transform={along}>
          <path d="M0 0h185v16H0Z" fill="#f7e6c3" />
          <rect x="5" y="4" width="97" height="8" fill="#857661" />
          <path d={ticks(24).map(i => `M${8 + i * 3.9} 5l-2 6`).join("")} stroke="#fff5dc" />
          <circle cx="170" cy="8" r="3.5" fill="#e26231" />
          <circle cx="159" cy="8" r="3.5" fill="#fff9e9" />
        </g>
      </g>
      <path d={face([20, 9, 147], [20, 97, 147], [50, 76, 167], [50, 30, 167])} fill="#efdab1" />
      <path d={face([20, 97, 147], [205, 97, 147], [175, 76, 167], [50, 76, 167])} fill="#fff8df" />
      <path d={line([104, 97, 147], [104, 76, 167])} strokeWidth=".7" />
      {block(50, 30, 167, 125, 46, 6)}
      {block(83, 33, 173, 50, 40, 9, trim)}
    </g>
  )
}

function Duct() {
  return (
    <g transform={at(87, 36, 179)}>
      <g transform={across}>
        <path d="M0 0v-14h34V0Z" fill="#f9edce" />
      </g>
      <path d="M0-14q0-28 28-34.59l34 10.5q-28 6.59-28 34.59Z" fill="#fff7df" />
      <path d="M7-11.84q0-28 28-34.59M23-6.9q0-28 28-34.59" opacity=".45" strokeWidth=".8" />
      <g transform={at(0, 34, 0)}>
        <g transform={along}>
          <path d="M0 0v-14Q0-42 28-42h35v34H45Q40-8 40-3V0Z" fill="#e4d1ab" />
          <path d="M0-14l40 10M6-32l35 24M28-42V-8" strokeWidth=".65" />
        </g>
      </g>
      <path fill="#fff9e9" d={face([28, 0, 42], [224, 0, 42], [224, 34, 42], [28, 34, 42])} />
      <path fill="#e4d1ab" d={face([60, 34, 42], [224, 34, 42], [224, 34, 8], [60, 34, 8])} />
      {[57, 130, 203, 225].map(x => (
        <g key={x} transform={at(x, 0, 0)}>
          <path fill="#f6e9c9" d={face([0, -2, 44], [5, -2, 44], [5, 36, 44], [0, 36, 44])} />
          <path fill="#b49c77" d={face([0, 36, 44], [5, 36, 44], [5, 36, 6], [0, 36, 6])} />
          <path fill="#c3ad8a" d={line([0, -2, 44], [0, -2, 42], [0, 34, 42], [0, 34, 6], [0, 36, 6], [0, 36, 44]) + "Z"} />
        </g>
      ))}
      <path d={line([64, 34, 8], [129, 34, 42], [64, 34, 42], [129, 34, 8])} strokeWidth=".6" opacity=".45" />
      <path d={line([135, 34, 8], [202, 34, 42], [135, 34, 42], [202, 34, 8])} strokeWidth=".6" opacity=".45" />
    </g>
  )
}

function Ladder() {
  return (
    <g className="kitchen-access" transform={at(113, 101, 0)}>
      <path d={face([0, 0, 0], [47, 0, 0], [47, 59, 0], [-22, 59, 0])} fill="#9a1940" stroke="none" opacity=".25" />
      {[40, 0].map(x => (
        <g key={x} transform={at(x, 0, 0)}>
          <path d="M0 0l23-97 6 2L6 2Z" fill="#e89215" />
          <path d="M10-37l38 12" strokeWidth="3.4" />
          <path d="M10-37l38 12" stroke="#fff8df" strokeWidth="1.6" />
          <path d="M23-96l30 114 6-2L29-94Z" fill="#ffc53a" />
          <path d="M26-90l29 105" stroke="#fffcac" strokeWidth="1.3" />
          <path d="M-1 1l2-8 6 2-1 8ZM52 18l-2-7 8-2 2 7Z" fill="#514435" />
        </g>
      ))}
      {ticks(6).map(i => <g key={i}>{block(-2, 51 - i * 4.4, 13 + i * 15, 46, 7, 3, brass)}</g>)}
      {block(-1, 20, 103, 48, 13, 6, brass)}
    </g>
  )
}

export function KitchenDrawing({ released, className }: { released: boolean; className?: string }) {
  const hatchId = useId()
  return (
    <svg className={className} data-kitchen={released ? "released" : "held"} aria-hidden="true"
      viewBox="0 0 560 405" fill="none" stroke="#44372b" strokeWidth="1.16" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="6" height="6" fill="#fff7df" />
          <path d="M0 0V6" stroke="#d03966" strokeWidth="3" />
        </pattern>
      </defs>
      <style>{`
        [data-kitchen] .kitchen-overhead { transition: transform 500ms cubic-bezier(.2,.7,.2,1); transform: translateY(-18px) }
        [data-kitchen=released] .kitchen-overhead { transform: translateY(0) }
        [data-kitchen] .kitchen-access { transition: opacity 240ms ease }
        [data-kitchen=released] .kitchen-access { opacity: 0 }
        @media (prefers-reduced-motion: reduce) {
          [data-kitchen] .kitchen-overhead, [data-kitchen] .kitchen-access { transition: none }
        }
      `}</style>
      <g transform="translate(17 317)">
        <Floor hatch={`url(#${hatchId})`} />
        <g className="kitchen-fittings">
          <WashStation />
          <g strokeDasharray="4 4" strokeWidth=".95">
            {[[20, 9], [205, 9], [20, 97], [205, 97]].map(([x, y]) => <path key={x + y} d={line([x, y, 146], [x, y, 0])} />)}
          </g>
          <Range />
        </g>
        <g className="kitchen-install">
          <g className="kitchen-overhead">
            <Hood />
            <Duct />
          </g>
          <Ladder />
        </g>
      </g>
    </svg>
  )
}
