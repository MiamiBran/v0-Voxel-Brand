import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { floorNotes, floors, project, tiltByReality, zeroAngle } from "@/components/prototype/tower-geometry"

export const alt = "Bartlett Builds — Field operations and systems. A structural drawing of the four-floor portfolio."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const azimuth = zeroAngle * Math.PI / 180
const coordinates = floors.map((floor, index) => {
  const camera = (point: [number, number, number]) => project(point, index, Math.sin(azimuth), Math.cos(azimuth), tiltByReality.systems)
  return {
    wire: floor.faces.map(face => "M" + face.corners.map(corner => camera(corner).map(Math.round).join(",")).join("L") + "Z").join(""),
    vertices: floor.vertices.map(camera),
  }
})

export default async function OpenGraphImage() {
  const [mono, display] = await Promise.all([
    readFile(join(process.cwd(), "node_modules/@fontsource/space-mono/files/space-mono-latin-700-normal.woff")),
    readFile(join(process.cwd(), "public/fonts/reality/space-grotesk-latin-600-normal.woff")),
  ])
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#08151c", color: "#def3ec", fontFamily: "Space Grotesk", fontWeight: 600, padding: 48 }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #37535c", paddingBottom: 18, fontFamily: "Space Mono", fontWeight: 700, fontSize: 19 }}>
        <span>Bartlett Builds</span><span style={{color: "#82e8e6"}}>SYSTEM / FIG. A</span>
      </div>
      <div style={{display: "flex", alignItems: "center", flex: 1, justifyContent: "space-between"}}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "48%" }}>
          <div style={{fontFamily: "Space Mono", fontWeight: 700, fontSize: 17}}>FIELD OPERATIONS &amp; SYSTEMS</div>
          <div style={{fontSize: 70, lineHeight: 1, letterSpacing: -4}}>Brandon Bartlett.</div>
          <div style={{fontSize: 28}}>I make the handoff work.</div>
        </div>
        <svg width="530" height="455" viewBox="72 0 450 468">
          {coordinates.map(({wire,vertices}, index) =>
            <g key={index}>
              <path d={wire} fill="none" stroke="#82e8e6" strokeWidth=".65" opacity=".65"/>
              {vertices.map(([cx,cy], i) => <circle key={i} cx={cx} cy={cy} r="1.4" fill={floorNotes[index].neon}/>)}
            </g>
          )}
        </svg>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #37535c", paddingTop: 18, fontFamily: "Space Mono", fontWeight: 700, fontSize: 17 }}>
        <span>FIELD METHOD / LOCAL BUILD</span><span>bartlettbuilds.pro</span>
      </div>
    </div>, { ...size, fonts: [
    {name: "Space Mono", data: mono, weight: 700},
    {name: "Space Grotesk", data: display, weight: 600},
  ] },
  )
}
