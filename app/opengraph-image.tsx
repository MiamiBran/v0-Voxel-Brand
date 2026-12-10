import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { corners, members, type ModelPoint } from "@/components/prototype/voxel-model"

export const alt = "Bartlett Builds — Field operations and systems. A structural drawing of the four-floor portfolio."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const project = ([x, y, z]: ModelPoint) =>
  [270 + (x * .85 - y * .53) * 36, 395 + (x * .53 + y * .85) * 12 - z * 33]
const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]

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
          <div style={{fontSize: 70, lineHeight: 1, letterSpacing: -4}}>I build the handoff.</div>
          <div style={{fontSize: 28}}>Brandon Bartlett</div>
        </div>
        <svg width="530" height="455" viewBox="0 0 540 460">
          {members.map((member, index) => {
            const vertices = corners(member).map(project)
            const wire = edges.map(([a,b]) => `M${vertices[a]}L${vertices[b]}`).join("")
            return <g key={index}><path d={wire} fill="none" stroke="#82e8e6" strokeWidth="1"/>
              {vertices.map(([cx,cy], i) => <circle key={i} cx={cx} cy={cy} r="1.5" fill="#d3ed9a"/>)}</g>
          })}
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
