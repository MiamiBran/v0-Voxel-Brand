export type Variant = "a" | "b" | "c"

// The simulation and both renderers share one viewport coordinate system.
// Distances are CSS pixels, angles radians, times seconds, positions centers.
export interface Panel {
  x: number
  y: number
  width: number
  height: number
  vx: number
  vy: number
  angle: number
  lift: number
}

export interface Frame {
  width: number
  height: number
  selected: number
  landing?: { panel: Panel; x: number; y: number }
  top: number
  bottom: number
  dpr: number
  dt: number
  time: number
  reduced: boolean
  cursor: { x: number; y: number; strength: number }
  panels: Panel[]
}

export interface Field {
  // Continue scheduling frames only while the surface is moving.
  draw(frame: Frame): boolean
  dispose?(): void
}
