// The four footprints follow the original voxel section index. All three
// drawings are projections of these cells, including the small contact spire.
export type Point = [number, number, number]
export type ScreenPoint = [number, number]
type Face = { corners: Point[]; center: Point; normal: Point }
type Floor = { faces: Face[]; vertices: Point[] }

const footprints: Point[][] = [[], [], [], []]
for (let x = -4; x <= 4; x++) {
  for (let y = -4; y <= 4; y++) {
    const distance = Math.abs(x) + Math.abs(y)
    if (distance <= 6) footprints[0].push([x, y, 0])
    if (distance <= 4) footprints[0].push([x, y, 1])
    if (Math.abs(x) <= 3 && Math.abs(y) <= 3 && distance <= 4) footprints[1].push([x, y, 0])
    if (distance <= 2) footprints[1].push([x, y, 1])
    if (Math.abs(x) <= 2 && Math.abs(y) <= 2 && distance <= 3) footprints[2].push([x, y, 0])
    if (distance <= 2) footprints[3].push([x, y, 0])
  }
}
for (let z = 1; z <= 3; z++) {
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) footprints[2].push([x, y, z])
  }
  footprints[3].push([0, 0, z])
}
for (const x of [-2, 2]) {
  for (const y of [-2, 2]) {
    footprints[1].push([x, y, 1], [x, y, 2])
  }
}

const sides: { normal: Point; corners: Point[] }[] = [
  { normal: [0, 0, 1], corners: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]] },
  { normal: [1, 0, 0], corners: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]] },
  { normal: [-1, 0, 0], corners: [[0,1,0],[0,0,0],[0,0,1],[0,1,1]] },
  { normal: [0, 1, 0], corners: [[1,1,0],[0,1,0],[0,1,1],[1,1,1]] },
  { normal: [0,-1, 0], corners: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]] },
]

function surface(cells: Point[]): Floor {
  const occupancy = new Set(cells.map(c => c.join(",")))
  const vertices = new Map<string, Point>()
  const faces: Face[] = []
  for (const [x,y,z] of cells) {
    for (const {normal, corners} of sides) {
      if (occupancy.has([x+normal[0], y+normal[1], z+normal[2]].join(","))) continue
      const points: Point[] = corners.map(([a,b,c]) => [x + a - .5, y + b - .5, z + c])
      for (const point of points) vertices.set(point.join(","), point)
      faces.push({ corners: points, normal, center: [x + normal[0]/2, y + normal[1]/2, z + .5 + normal[2]/2] })
    }
  }
  return { faces, vertices: [...vertices.values()] }
}

export const floors = footprints.map(surface)
export const towerSize = { width: 600, height: 465 }
export const zeroAngle = 32
export const levels = [388, 280, 177, 80]

export function project(point: Point, index: number, sin: number, cos: number, tilt: number): ScreenPoint {
  const [x,y,z] = point
  return [298 + (x*cos-y*sin)*33, levels[index] + (x*sin+y*cos)*24*tilt - z*17]
}

export function visibleFaces(floor: Floor, sin: number, cos: number, all: boolean) {
  const depth = ({ center: [x,y,z] }: Face) => x*sin + y*cos + z*.68
  return floor.faces.filter(({normal: [x,y,z]}) => all || z || x*sin+y*cos > .001)
    .sort((a,b) => depth(a)-depth(b))
}

export const tiltByReality = { plan: .35, field: .48, systems: .43 }

// A convex envelope is a forgiving pointer target around each individual
// floor. It follows orbit and lift, leaving the gaps between floors free.
export function hull(points: ScreenPoint[]): ScreenPoint[] {
  const sorted = [...points].sort((a,b) => a[0]-b[0] || a[1]-b[1])
  const turn = (a: ScreenPoint, b: ScreenPoint, c: ScreenPoint) =>
    (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
  const half = (list: ScreenPoint[]) => {
    const chain: ScreenPoint[] = []
    for (const p of list) {
      while (chain.length > 1 && turn(chain[chain.length-2],chain[chain.length-1],p) <= 0) chain.pop()
      chain.push(p)
    }
    return chain.slice(0,-1)
  }
  return half(sorted).concat(half(sorted.reverse()))
}

// Only exterior corner candidates contribute to an orthographic silhouette.
// Trace the 2D hull once for each z plane, rather than all cells every frame.
export const outlines = floors.map(floor => {
  const planes = new Map<number, ScreenPoint[]>()
  for (const [x,y,z] of floor.vertices) {
    const ring = planes.get(z) ?? []
    ring.push([x,y])
    planes.set(z,ring)
  }
  return [...planes].flatMap(([z,points]) => hull(points).map(([x,y]): Point => [x,y,z]))
})

export const floorNotes = [
  { name: "Work", target: "Selected work", ink: "#a32b68", light: "#e58ab4", shadow: "#bd437d", neon: "#ff80b6" },
  { name: "Approach", target: "Operating method", ink: "#006d83", light: "#82ccd8", shadow: "#388fa5", neon: "#63d8e4" },
  { name: "About", target: "About & practice", ink: "#36714d", light: "#9cc7a0", shadow: "#597f58", neon: "#a1d68d" },
  { name: "Contact", target: "Contact", ink: "#90651b", light: "#e8c368", shadow: "#ba8830", neon: "#f3c862" },
] as const
