import { floorNotes, floors, hull, levels, outlines, project, tiltByReality, towerSize, visibleFaces, type Point, type ScreenPoint } from "./tower-geometry"
import type { Reality } from "./reality-provider"

type Pose = { angle: number; lift: number[]; pull: number; target: number | null; time: number }

function line(ctx: CanvasRenderingContext2D, points: ScreenPoint[], close = false) {
  ctx.beginPath()
  points.forEach(([x,y], i) => { if (i === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y) })
  if (close) ctx.closePath()
}

function mix(a: ScreenPoint, b: ScreenPoint, t: number): ScreenPoint {
  return [a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t]
}

function guides(ctx: CanvasRenderingContext2D, reality: Reality, angle: number) {
  const system = reality === "systems"
  ctx.save()
  ctx.strokeStyle = system ? "#385b64" : "#8e9286"
  ctx.lineWidth = .7
  for (const [x,y] of [[18,19],[582,19],[18,446],[582,446]]) {
    line(ctx, [[x-5,y],[x+5,y]])
    ctx.stroke()
    line(ctx, [[x,y-5],[x,y+5]])
    ctx.stroke()
  }
  ctx.setLineDash([8,4,1.5,4])
  line(ctx, [[298,8],[298,438]])
  ctx.stroke()
  line(ctx, [[71,388],[533,388]])
  ctx.stroke()
  ctx.setLineDash([])
  if (system) {
    ctx.strokeStyle = "#406b71"
    ctx.beginPath()
    ctx.ellipse(298,388,183,53,0,0,Math.PI*2)
    ctx.stroke()
    ctx.setLineDash([2,6])
    ctx.beginPath()
    ctx.ellipse(298,388,199,60,0,0,Math.PI*2)
    ctx.stroke()
  } else if (reality === "plan") {
    line(ctx, [[65,80],[65,388]])
    ctx.stroke()
    const labels = ["F1", "F2", "F3", "F4"]
    for (const [i,y] of levels.entries()) {
      line(ctx, [[60,y+4],[70,y-4]])
      ctx.stroke()
      ctx.save()
      ctx.fillStyle = floorNotes[i].ink
      ctx.font = '9px "Space Mono", monospace'
      ctx.fillText(labels[i], 38, y + 3)
      ctx.restore()
    }
    ctx.font = '8px "Space Mono", monospace'
    ctx.fillStyle = "#677067"
    ctx.save()
    ctx.translate(54,249)
    ctx.rotate(-Math.PI/2)
    ctx.fillText("SECTION A—A",0,0)
    ctx.restore()
  } else {
    ctx.strokeStyle = "#ad5847"
    ctx.lineWidth = 1.15
    ctx.setLineDash([9,5,2,5])
    line(ctx, [[91,403],[223,429],[465,406]])
    ctx.stroke()
    ctx.setLineDash([])
    ctx.beginPath()
    ctx.arc(87,402,7,0,Math.PI*2)
    ctx.stroke()
    ctx.font = '9px monospace'
    ctx.fillStyle = "#863e32"
    ctx.fillText("A",84,405)
  }
  // The compass is attached to the drawing's actual azimuth.
  ctx.setLineDash([])
  ctx.translate(51,47)
  ctx.rotate(-angle * Math.PI / 180)
  ctx.beginPath()
  ctx.arc(0,0,13,0,Math.PI*2)
  ctx.stroke()
  line(ctx, [[0,-11],[3.5,4],[0,1],[-3.5,4]],true)
  ctx.fillStyle = system ? "#92d4cd" : "#646960"
  ctx.fill()
  ctx.restore()
}

// The field sheet is an assembly study. Thin steel bays wrap two of the
// exposed edges and rotate with the contact points on the concrete mass.
function scaffold(ctx: CanvasRenderingContext2D, projectPoint: (p: Point) => ScreenPoint, level: number, sin: number, cos: number) {
  const extent = level === 0 ? 3.5 : 1.5
  const rail = level === 0 ? 4.77 : 1.72
  const foot = level === 0 ? 0 : 1
  const top = level === 0 ? 1.85 : 4.2
  ctx.strokeStyle = "#505854"
  ctx.lineWidth = .95
  for (const [horizontal, depth] of [[true,cos], [false,sin]] as const) {
    // A screened-off bay sits behind its parent slab as the model turns.
    if (Math.abs(depth) < .24) continue
    const point = (x: number, z: number): ScreenPoint => projectPoint(horizontal
      ? [x,Math.sign(depth)*rail,z] : [Math.sign(depth)*rail,x,z])
    for (let bay = -extent; bay <= extent; bay += 1) {
      line(ctx,[point(bay,foot),point(bay,top)])
      ctx.stroke()
      if (bay === extent) continue
      line(ctx,[point(bay,foot+.1),point(bay+1,top-.35)])
      ctx.stroke()
    }
    for (const z of [foot+.1,top-.35,top]) {
      line(ctx,[point(-extent,z),point(extent,z)])
      ctx.stroke()
    }
  }
}

export type FloorPick = { faces: Path2D; offset: ScreenPoint }

export function drawTower(
  ctx: CanvasRenderingContext2D, reality: Reality, pose: Pose,
  hits: (SVGPolygonElement | null)[], picks: FloorPick[],
) {
  const {angle, lift, pull, target, time} = pose
  const sin = Math.sin(angle * Math.PI / 180)
  const cos = Math.cos(angle * Math.PI / 180)
  const system = reality === "systems"
  const field = reality === "field"
  const tilt = tiltByReality[reality]
  const smallDrawing = ctx.canvas.clientWidth < 420
  ctx.clearRect(0,0,towerSize.width,towerSize.height)
  guides(ctx,reality,angle)
  ctx.lineJoin = "round"

  for (const [i,floor] of floors.entries()) {
    const note = floorNotes[i]
    const amount = lift[i]
    const xShift = -amount*16 - (i === 0 ? pull*38 : 0)
    const yShift = -amount*(i===3 ? 3 : 11) + (i === 0 ? pull*11 : 0) + (i>0 ? -pull*12*i : 0)
    const projectPoint = (point: Parameters<typeof project>[0]): ScreenPoint => project(point,i,sin,cos,tilt)
    const boundary = hull(outlines[i].map(projectPoint))
    const liveBoundary: ScreenPoint[] = boundary.map(([x,y]) => [x+xShift,y+yShift])
    // Keep the gap between resting and lifted positions interactive, so a
    // floor cannot oscillate as it moves away from a stationary pointer.
    const targetBoundary = amount > .015 ? hull(boundary.concat(liveBoundary)) : liveBoundary
    hits[i]?.setAttribute("points", targetBoundary.map(([x,y]) => x.toFixed(1)+","+y.toFixed(1)).join(" "))

    ctx.save()
    ctx.translate(xShift,yShift)
    const muted = target !== null && target !== i
    ctx.globalAlpha = muted ? .62 : 1
    const silhouette = new Path2D()
    picks[i] = { faces: silhouette, offset: [xShift, yShift] }
    const faces = visibleFaces(floor,sin,cos,system)
    for (const face of faces) {
      const vertices = face.corners.map(projectPoint)
      const top = face.normal[2] === 1
      const front = face.normal[1] !== 0
      const backFacing = face.normal[0]*sin+face.normal[1]*cos < -.001 && !top
      if (!backFacing) {
        // Front-facing faces share a winding. Their paths give us the painted
        // silhouette, including the notches in the spire and the raised piers.
        silhouette.moveTo(...vertices[0])
        for (const vertex of vertices.slice(1)) silhouette.lineTo(...vertex)
        silhouette.closePath()
      }
      line(ctx,vertices,true)
      if (system) {
        ctx.lineWidth = top ? .75 : .7
        ctx.strokeStyle = backFacing ? "#1e4e5b" : muted ? "#58949e" : i === target ? note.neon : "#8cdcdf"
        ctx.stroke()
        continue
      }
      ctx.fillStyle = field
        ? top ? "#d2d1bb" : front ? "#c2b8a3" : note.shadow
        : "#f3f0e7"
      ctx.fill()
      if (field && !top && !front) {
        ctx.strokeStyle = "#334441"
        ctx.lineWidth = .65
        for (const t of [.28,.52,.76]) {
          line(ctx,[mix(vertices[0],vertices[3],t),mix(vertices[1],vertices[2],Math.min(1,t+.34))])
          ctx.stroke()
        }
      }
      if (top && i === target) {
        ctx.globalAlpha *= field ? .44 : .13 * amount
        ctx.fillStyle = note.light
        line(ctx,vertices,true)
        ctx.fill()
        ctx.globalAlpha = muted ? .62 : 1
      }
      line(ctx,vertices,true)
      ctx.strokeStyle = field ? "#374640" : note.ink
      ctx.lineWidth = smallDrawing ? (top ? 1.22 : 1.05) : (top ? .9 : .77)
      ctx.stroke()
    }
    if (field && (i===0 || i===2)) scaffold(ctx,projectPoint,i,sin,cos)
    if (system) {
      ctx.fillStyle = i===target ? note.neon : "#9ce4df"
      for (const v of floor.vertices) {
        const [x,y] = projectPoint(v)
        const radius = v[2] > 1 ? 1.9 : 1.25
        ctx.fillRect(x-radius/2,y-radius/2,radius,radius)
      }
    }
    // Section A–A on the work floor becomes the cut in the kitchen drawing.
    if (i === 0 && amount > .015) {
      const start = projectPoint([-4.75, 0, 2.2])
      const end = projectPoint([4.75, 0, 2.2])
      ctx.save()
      ctx.globalAlpha = amount
      ctx.strokeStyle = system ? note.neon : note.ink
      ctx.fillStyle = system ? "#08151c" : "#f7f4eb"
      ctx.lineWidth = 1.7
      ctx.setLineDash([9, 3, 2, 3])
      line(ctx, [start, end])
      ctx.stroke()
      ctx.setLineDash([])
      ctx.font = 'bold 9px "Space Mono",monospace'
      ctx.textAlign = "center"
      for (const [x, y] of [start, end]) {
        ctx.beginPath()
        ctx.arc(x, y, 6.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.save()
        ctx.fillStyle = ctx.strokeStyle
        ctx.fillText("A", x, y + 3)
        ctx.restore()
      }
      ctx.restore()
    }
    // A plotted outline keeps the selected mass identifiable from any azimuth.
    if (amount > .01) {
      ctx.globalAlpha = amount * .78
      ctx.strokeStyle = system ? note.neon : note.ink
      ctx.lineWidth = 1.65
      line(ctx,boundary,true)
      ctx.stroke()
    }
    ctx.restore()

    const edge = liveBoundary.reduce((best,p) => p[0]>best[0] ? p : best)
    const labelY = [378,268,181,94][i]
    ctx.strokeStyle = system ? note.neon : note.ink
    ctx.fillStyle = ctx.strokeStyle
    ctx.globalAlpha = muted ? .5 : 1
    ctx.lineWidth = (amount>.1 ? 1.3 : .85)
    ctx.setLineDash(field ? [4,2] : [])
    line(ctx,[edge,[Math.max(edge[0]+8,480),labelY],[510,labelY]])
    ctx.stroke()
    ctx.setLineDash([])
    ctx.beginPath()
    ctx.arc(edge[0],edge[1],system ? 2.1 : 1.7,0,Math.PI*2)
    ctx.fill()
    if (field && i===(target ?? 0)) {
      ctx.save()
      ctx.translate(...edge)
      ctx.rotate(-.22)
      ctx.strokeStyle = "#ab4b30"
      ctx.beginPath()
      ctx.moveTo(-13, 0)
      for (let n = 0; n < 8; n++) {
        const a = Math.PI + n*Math.PI/4
        const mid = a + Math.PI/8
        const end = a + Math.PI/4
        ctx.quadraticCurveTo(19*Math.cos(mid), 14*Math.sin(mid), 13*Math.cos(end), 8*Math.sin(end))
      }
      ctx.closePath()
      ctx.stroke()
      ctx.restore()
    }
    if (system && i===target) {
      const t = (time*.0008)%1
      const cursor = mix(edge,[Math.max(edge[0]+8,480),labelY],t)
      ctx.fillRect(cursor[0]-2,cursor[1]-2,4,4)
    }
    ctx.font = 'bold 12px "Space Mono", monospace'
    ctx.fillText("F"+(i+1),516,labelY+4)
    ctx.font = '9px "Space Mono", monospace'
    ctx.fillText(note.name.toUpperCase(),516,labelY+16)
    ctx.globalAlpha = 1
  }
}
