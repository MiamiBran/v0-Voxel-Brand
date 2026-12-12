export function ramp(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

type View = { x: number; y: number; scale: number }
type Projection = Pick<DOMMatrix, "a" | "b" | "c" | "d" | "e" | "f">

// Work in projected tile units. The 16 × 9 Plan floor has a 17 px run,
// 4 px rise and 5.25 px fall. Kitchen coordinates use a 21 px run.
export function camera(progress: number, width: number, height: number, m: Projection, end: View) {
  const x = 25 * 17 / 2
  const y = (9 * 5.25 - 16 * 4) / 2
  const inwards = ramp(0, .41, progress)
  const outwards = ramp(.43, .85, progress)
  const middle = Math.min(width * .94 / 525, height * .54 / 155)
  function blend(start: number, focus: number, finish: number) {
    return (start * (1 - inwards) + focus * inwards) * (1 - outwards) + finish * outwards
  }
  return {
    x: blend(m.e + m.a * x + m.c * y, width / 2, end.x),
    y: blend(m.f + m.b * x + m.d * y, height * .55, end.y),
    scale: blend(Math.hypot(m.a, m.b) * 17 / 21, middle, end.scale),
    tilt: Math.atan2(m.b, m.a) * (1 - inwards),
  }
}
