import type { Variant } from "./field"

type DrawingProps = { variant: Variant }

const mint = "#a1ffd3"

// Axonometric tile runs. Batch each visible face orientation into one path
// so the moving assembly only needs a few composited groups.
function slab(
  rows: string[], step: number, rise: number, fall: number, depth: number,
  [top, left, right, ink]: string[],
) {
  let tiles = "", near = "", far = "", perimeter = ""
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] !== "#") continue
      const x = (i + j) * step
      const y = j * fall - i * rise
      const start = `M${x} ${y}`
      const across = `l${step} -${rise}`
      const down = `l${step} ${fall}`
      tiles += `${start}${across}${down}l-${step} ${rise}Z`
      if (row[i - 1] !== "#") {
        near += `${start}${down}v${depth}l-${step} -${fall}Z`
        perimeter += start + down
      }
      if (rows[j + 1]?.[i] !== "#") {
        const edge = `M${x + step} ${y + fall}${across}`
        far += `${edge}v${depth}l-${step} ${rise}Z`
        perimeter += edge
      }
      if (rows[j - 1]?.[i] !== "#") perimeter += start + across
      if (row[i + 1] !== "#") perimeter += `M${x + step} ${y - rise}${down}`
    }
  })
  return (
    <g stroke={ink}>
      <path d={near} fill={left} />
      <path d={far} fill={right} />
      <path d={tiles} fill={top} strokeWidth=".95" strokeOpacity=".92" />
      <path d={perimeter} fill="none" strokeWidth="1.3" />
    </g>
  )
}

const base = slab([
  "################",
  "################",
  "################",
  "######....######",
  "######....######",
  "######....######",
  "################",
  "################",
  "################",
], 17, 4, 5.25, 15, ["#f9e0e7", "#efb4c7", "#e99cb6", "#a42651"])

// The same 16 × 9 floor travels from the cover into the kitchen cutaway.
export function FloorLayer() {
  return (
    <svg className="floor-layer" viewBox="0 -64 425 126.25" width="425" height="126.25"
      fill="none" strokeWidth="1.05" strokeLinejoin="round" aria-hidden="true">{base}</svg>
  )
}

const cyan = ["#def2f0", "#ade0e0", "#8ccecf", "#206e73"]
const gallery = slab([
  "###.#############",
  "#################",
  "#################",
  "######....#######",
  "######....#######",
  "######....#######",
  "#################",
  "#################",
  "#####.###.##.####",
], 16, 3.75, 4.75, 14, cyan)

const roof = slab([
  "######..#########",
  "######..#########",
  "#################",
  "#################",
  "#################",
  "#################",
  "#################",
  "########.########",
], 16, 3.75, 4.75, 14, ["#e7f1dd", "#c9ddbe", "#accaab", "#436b4d"])

const ochre = ["#fff3d6", "#f7d595", "#eab65d", "#aa6516"]
const cap = slab([".##.", "####", "####", ".##."], 20, 5.5, 6, 15, ochre)
const crown = slab(["#"], 24, 6, 7, 38, ochre)
const riser = slab(["#"], 16, 3.75, 4.75, 18, cyan)

function Column({ x, y, height }: { x: number; y: number; height: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="#534f49">
      <path d={`M-9 0 0 3v-${height}l-9-3Z`} fill="#eeeae3" />
      <path d={`M0 3 9 0v-${height}l-9 3Z`} fill="#cfcac4" />
    </g>
  )
}

function Blueprint() {
  return (
    <svg aria-hidden="true" viewBox="0 0 436 355" fill="none" strokeWidth="1.05" strokeLinejoin="round">
      <g style={{ transform: "translateY(var(--plate-spread, 0px))" }}>
        <Column x={22} y={320} height={35} />
        <Column x={157} y={346} height={28} />
        <Column x={330} y={305} height={34} />
        <Column x={416} y={286} height={38} />
        <g data-floor="base" transform="translate(5 270)">{base}</g>
        <Column x={149} y={299} height={72} />
        <Column x={331} y={252} height={66} />
      </g>
      <path d="M22 180V269M90 199V272M228 196V270M420 162V236" stroke="#4f4945" strokeDasharray="5 4" />
      <g transform="translate(10 177)">
        {gallery}
        <g transform="translate(48 -12.25)">{riser}</g>
        <g transform="translate(336 -45.75)">{riser}</g>
      </g>
      <Column x={122} y={201} height={70} />
      <Column x={314} y={169} height={74} />
      <path d="M22 98V180M152 135V211M216 122V160M283 107V176M368 88V150M412 81V146" stroke="#544e46" strokeDasharray="5 4" />
      <g style={{ transform: "translateY(calc(-1 * var(--plate-spread, 0px)))" }}>
        <g transform="translate(20 93)">{roof}</g>
        <g transform="translate(166 45)">{cap}</g>
        <g transform="translate(224 14)">{crown}</g>
      </g>
    </svg>
  )
}

function CircuitPlates() {
  return (
    <svg aria-hidden="true" viewBox="0 0 166 157" fill="none" stroke={mint} strokeWidth="1.2" strokeLinejoin="round">
      <path strokeWidth=".8" strokeDasharray="2 1.4" opacity=".75" d="M18 41v91M53 53v89M112 13v87M148 25v89" />
      {[0, 1, 2].map((level) => (
        <g key={level} transform={`translate(0 ${47 * level})`}>
          <g style={{ transform: `translateY(calc(${level - 1} * var(--plate-spread, 0px)))` }}>
            <path d="M3 38 112 4 163 20 54 54Z M3 38v5l51 16 109-34v-5M54 54v5" />
            <path d="M5 40 51 54M66 52 135 30M28 33 68 21M13 46v-4M44 50v5M147 25v5" strokeWidth=".85" />
            {[ [18, 38], [53, 49], [112, 9], [148, 20], [35, 33], [95, 14], [132, 25] ].map(([x, y]) => (
              <ellipse key={x} cx={x} cy={y} rx="3" ry="1.35" strokeWidth="1" />
            ))}
            <path
              strokeWidth="1"
              d={[
                "M64 51v-5l63-19 6 3M69 46l54-16m-5-9h-6v-4M21 39l12 4",
                "M41 33l44-14 6 2-45 14ZM80 43l-9-3 18-6 10 3M127 10l-10 3 17 5 10-3",
                "M20 43l14-4 18 6-12 4M120 7l-14 5 19 6 16-5M98 40l-9-3 10-3 9 3",
              ][level]}
            />
          </g>
        </g>
      ))}
    </svg>
  )
}

function OrangeBlock({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#ff7015" d={`M0 0l41-20 ${size} ${size / 2}-41 20Z`} />
      <path fill="#c13f00" d={`M0 0l${size} ${size / 2}v10L0 10Z`} />
      <path fill="#932600" d={`M${size} ${size / 2}l41-20v10l-41 20Z`} />
    </g>
  )
}

export function FloorPlates({ variant }: DrawingProps) {
  if (variant === "a") return <Blueprint />
  if (variant === "c") return <CircuitPlates />
  return (
    <svg aria-hidden="true" viewBox="0 0 128 108">
      <g style={{ transform: "translateY(calc(-1 * var(--plate-spread, 0px)))" }}>
        <OrangeBlock x={44} y={26} size={24} />
      </g>
      <OrangeBlock x={2} y={59} size={43} />
      <g style={{ transform: "translateY(var(--plate-spread, 0px))" }}>
        <OrangeBlock x={66} y={81} size={19} />
      </g>
    </svg>
  )
}

function Cube({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M1 6 11 1 21 6V17L11 22 1 17Z" />
      <path d="M1 6 11 11 21 6M11 11V22" fill="none" />
    </g>
  )
}

export function BrandMark({ variant }: DrawingProps) {
  if (variant === "b") {
    return (
      <svg aria-hidden="true" viewBox="0 0 42 45" fill="#080806" stroke="#ffe9ba" strokeWidth=".9">
        <Cube x={20} />
        <Cube x={10} y={11} />
        <Cube y={22} />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 22 23" fill="none" stroke="currentColor" strokeWidth={variant === "a" ? .95 : 1.12}>
      <Cube />
    </svg>
  )
}

export function TruemateMark({ variant }: DrawingProps) {
  if (variant === "a") {
    return (
      <svg aria-hidden="true" viewBox="0 0 42 44" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M1 27 21 17V6L31 1 41 6V28L11 43 1 38Z M1 27 11 32 31 22V11L41 6M11 32V43M11 22 21 27V38M21 17 31 22M21 6 31 11" />
      </svg>
    )
  }
  if (variant === "b") {
    return (
      <svg aria-hidden="true" viewBox="0 0 44 35" fill="#080806" stroke="#ffebc5" strokeWidth=".9">
        <Cube x={10} />
        <Cube y={5} />
        <Cube x={22} y={12} />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 54 40" fill="none" stroke={mint} strokeWidth="1.6">
      <path d="M10 28 23 12M31 12 44 28" />
      <circle cx={7} cy={33} r={6} />
      <circle cx={27} cy={7} r={6} />
      <circle cx={47} cy={33} r={6} />
    </svg>
  )
}
