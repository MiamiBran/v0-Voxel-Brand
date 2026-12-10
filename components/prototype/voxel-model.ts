// Model coordinates are measured in modular bays. Every projection uses these members.
export type ModelPoint = [number, number, number]
type Member = {
  origin: ModelPoint
  size: ModelPoint
  floor: number
  material: "deck" | "column" | "core" | "beam"
}

const footprints = [
  { x: -5, y: -3, w: 10, d: 6 },
  { x: -5, y: -3, w: 10, d: 6 },
  { x: -4, y: -2, w: 9, d: 5 },
  { x: -2, y: -2, w: 6, d: 4 },
]

function makeModel(): Member[] {
  const members: Member[] = []
  const add = (floor: number, material: Member["material"], origin: ModelPoint, size: ModelPoint) =>
    members.push({ floor, material, origin, size })

  for (const [floor, { x, y, w, d }] of footprints.entries()) {
    const z = floor * 2.2
    add(floor, "deck", [x, y, z], [w, d, 0.34])
    // A continuous service spine, with open bays on the long elevation.
    add(floor, "core", [x + 0.65, y + 0.6, z + 0.34], [w * 0.36, d * 0.55, 1.86])
    const upper = footprints[Math.min(floor + 1, footprints.length - 1)]
    for (const cx of [upper.x + 0.5, upper.x + upper.w / 2, upper.x + upper.w - 0.8]) {
      for (const cy of [upper.y + 0.4, upper.y + upper.d - 0.7]) {
        add(floor, "column", [cx, cy, z + 0.34], [0.3, 0.3, 1.86])
      }
    }
    add(floor, "beam", [upper.x + 0.22, upper.y + upper.d - 0.76, z + 1.99], [upper.w - 0.44, 0.4, 0.21])
  }
  add(3, "deck", [-2.18, -2.18, 8.8], [6.36, 4.36, 0.3])
  add(3, "core", [-0.8, -1.3, 9.1], [2.1, 1.8, 0.65])
  return members
}

export const members = makeModel()

export function corners({ origin: [x, y, z], size: [w, d, h] }: Member): ModelPoint[] {
  return [
    [x, y, z],
    [x + w, y, z],
    [x + w, y + d, z],
    [x, y + d, z],
    [x, y, z + h],
    [x + w, y, z + h],
    [x + w, y + d, z + h],
    [x, y + d, z + h],
  ]
}
