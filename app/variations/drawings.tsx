import { useId } from "react"
import type { Variant } from "./field"

type DrawingProps = { variant: Variant }

const mint = "#a1ffd3"

// Square footings share the same two axes as the slab edges.
function Column({ x, y, height }: { x: number; y: number; height: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-7 0 0-1.6 7 0 0 2Z M-7 0v${height}l7 2 7-1.6V0 M0 2v${height}`} />
      <path d={`M-5 1v${height}m2 0V2m8-1v${height}`} strokeWidth=".65" opacity=".8" />
    </g>
  )
}

function Blueprint() {
  const dots = useId()
  const hatch = useId()
  const roof = "M5 58 95 37.75 118 44.25 194 27.15 171 20.65 245 4 369 39 300 54.5 289 51.5 233 64 244 67 129 93Z"
  const floor = "M5 58 245 4 369 39 129 93Z"
  const stairwell = "M115 60 186 44 243 60 172 76Z"
  return (
    <svg aria-hidden="true" viewBox="0 0 374 269" fill="none" stroke="white" strokeWidth="1.5" strokeLinejoin="round">
      <defs>
        <pattern id={dots} width="6" height="5" patternUnits="userSpaceOnUse" patternTransform="skewY(-12.7)">
          <path d="M1 1h.1M4 3.5h.1" strokeLinecap="round" strokeWidth=".88" opacity=".72" />
        </pattern>
        <pattern id={hatch} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4 4 0" strokeWidth=".65" opacity=".85" />
        </pattern>
      </defs>

      <g strokeDasharray="4 4" strokeWidth="1.2" opacity=".9">
        <path d="M14 69v133M359 50v136M129 101v62m0 11v57M192 87v60m0 13v54M241 18v55m0 16v57" />
        <path d="M90 93v54m0 16v55M318 60v59m0 11v61" />
      </g>

      {[2, 1, 0].map((level) => (
        <g key={level} transform={`translate(0 ${level * 72})`}>
          <g style={{ transform: `translateY(calc(${level - 1} * var(--plate-spread, 0px)))` }}>
            {level === 2 && (
              <>
                <Column x={18} y={70} height={27} />
                <Column x={129} y={101} height={20} />
                <Column x={286} y={66} height={25} />
                <Column x={357} y={50} height={28} />
              </>
            )}
            <path
              d={level === 0 ? roof : floor + stairwell}
              fill={`url(#${dots})`}
              fillRule="evenodd"
            />
            <path d="M5 58v8l124 35v-8m0 8 240-54v-8" />
            <path d="M5 58 129 93 369 39v8l-240 54L5 66Z" stroke="none" fill={`url(#${hatch})`} />
            <path strokeWidth=".8" d="M7 60 129 95 367 41M23 58 129 88 352 38M129 93v8" />
            {level === 0 ? (
              <path d="M233 64v5M289 52v5M300 55v8M194 27l-16-4M95 38v8l14-4" />
            ) : (
              <>
                <path d="M130 64 186 52 227 64M186 44v8" />
                <path d="M74 43 132 59m91-51 110 31-44 11-109-31M61 67l116-26" strokeWidth=".8" />
              </>
            )}
            <g strokeWidth="1.1">
              <path d="M12 58l8 2 9-2-8-2ZM234 10l8 2 9-2-8-2ZM119 87l8 2 9-2-8-2ZM343 40l8 2 9-2-8-2Z" />
            </g>
            {level === 1 && (
              <>
                <Column x={102} y={21} height={58} />
                <Column x={272} y={-3} height={54} />
              </>
            )}
            {level === 2 && (
              <>
                <Column x={129} y={29} height={57} />
                <Column x={286} y={-6} height={50} />
              </>
            )}
          </g>
        </g>
      ))}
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
      <svg aria-hidden="true" viewBox="0 0 42 44" fill="none" stroke="#1026ed" strokeWidth="1.2" strokeLinejoin="round">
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
