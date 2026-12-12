import { useId } from "react"
import "./approval-drawing.css"

const members = [
  { name: "Alex", x: 84, balance: 200, line: "M84 270V237L176 209H280" },
  { name: "Sam", x: 280, balance: 50, line: "M280 270V209" },
  { name: "House admin", x: 476, balance: 50, line: "M476 270V237L384 209H280" },
]

// A cutaway keeps the trap visible below the lip of the sink.
function SinkTrap() {
  const bend = "M256 137V169C256 202 300 202 300 169V166Q300 157 311 154L353 141"
  const tap = "M220 75V36C220 5 266 8 266 38V50"

  return (
    <g stroke="var(--ap-edge)" strokeWidth="1.65" strokeLinejoin="round">
      <g fill="none">
        <path d={bend} strokeWidth="22" />
        <path d={bend} stroke="var(--ap-pipe)" strokeWidth="18.5" />
        <path d={bend} transform="translate(-3 -3)" stroke="var(--ap-glint)" strokeWidth="3.5" />
      </g>
      <ellipse cx="353" cy="141" rx="6" ry="10.5" transform="rotate(-18 353 141)" fill="var(--ap-deep)" />
      <g fill="var(--ap-pipe)">
        <path d="M242 146v12q14 8 28 0v-12Z" />
        <path d="M242 152q14 8 28 0M248 149v11m15-11v11" strokeWidth="1" />
        <path d="M318 139l12-4q13 5 7 25l-12 4q5-16-7-25Z" />
        <path d="M323 137q13 8 7 25m-7-17 12-4m-8 17 11-4" strokeWidth="1" />
      </g>

      <path d="M183 85l9 36q1 6 9 9l43 20q7 3 15 1l103-31q8-2 10-11l6-26Z" fill="var(--ap-mid)" />
      <path d="M249 115v36q6 2 12-1l101-30q8-2 10-11l6-26Z" fill="var(--ap-shade)" />
      <path d="M162 83v10l85 39 151-46V76Z" fill="var(--ap-mid)" />
      <path d="M247 122v10l151-46V76Z" fill="var(--ap-shade)" />
      <path d="M162 83l151-46 85 39-151 46Z" fill="var(--ap-ceramic)" />
      <path d="M210 88q-9-4 2-7l96-29q7-2 14 1l39 18q10 4-1 7l-97 29q-7 2-14-1Z" fill="var(--ap-shade)" />
      <path d="M221 93l85-26q8-3 17 1l26 13-86 26q-7 2-14-1Z" fill="var(--ap-mid)" />
      <path d="M315 52v14M188 98l46 21m26 4 122-37" strokeWidth=".9" />
      <ellipse cx="284" cy="86" rx="10" ry="4.5" fill="var(--ap-deep)" />
      <path d="M280 86h8" stroke="var(--ap-glint)" />
      <path d="M207 74v6c0 7 26 7 26 0v-6" fill="var(--ap-shade)" />
      <ellipse cx="220" cy="74" rx="13" ry="5" fill="var(--ap-ceramic)" />
      <g fill="none">
        <path d={tap} strokeWidth="12" />
        <path d={tap} strokeWidth="8.5" stroke="var(--ap-mid)" />
        <path d={tap} transform="translate(-2 -1.7)" stroke="var(--ap-glint)" strokeWidth="2" />
      </g>
      <path d="M259 45h14v8q-7 3-14 0ZM214 56h12v15q-6 4-12 0Z" fill="var(--ap-ceramic)" />
      <path d="M217 60l-19 5v-4l19-6Z" fill="var(--ap-shade)" />
    </g>
  )
}

function Resident({ index, voted }: { index: number; voted: boolean }) {
  return (
    <g stroke="var(--ap-edge)" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-65 0v11L0 33l65-22V0" fill="var(--ap-shade)" />
      <path d="M-65 0v11L0 33V22Z" fill="var(--ap-mid)" />
      <path d="M0-22 65 0 0 22-65 0Z" fill="var(--ap-ceramic)" />
      <path d="M-43-7l65 22M-22-15l65 22M-43 7l65-22M-22 15l65-22" opacity=".42" strokeWidth="1" />
      <g className="ap-risers" strokeWidth="1.2">
        {[-49, 48].map(x => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M-10-8v10L0 6l10-4V-8" fill="var(--ap-shade)" />
            <path d="M-10-8L0-4V6L-10 2Z" fill="var(--ap-pipe)" />
            <path d="M-10-8L0-12 10-8 0-4Z" fill="var(--ap-mid)" />
          </g>
        ))}
      </g>
      <path d="M-28 0V-14L-7-24l11 3 8-3 16 8V0L-3 10Z" fill="var(--ap-mid)" />
      <path d="M-28 0v-14l26 9 30-11V0L-3 10Z" fill={voted ? "var(--ap-vote)" : "var(--ap-shade)"} />
      <path d="M-3-5V10L-28 0v-14Z" fill="var(--ap-deep)" opacity=".55" />
      <path d="M-6-26v12l6 3 7-3v-12Z" fill="var(--ap-mid)" />
      <path d="M-15-48v21l13 6 17-6v-21Z" fill="var(--ap-ceramic)" />
      <path d="M-15-48v21l13 6v-23Z" fill="var(--ap-shade)" />
      <path d="M-16-50l14-5 18 5v10L-2-34l-14-6Z" fill="var(--ap-deep)" />
      <path d="M-16-50l14-5 18 5-18 6Z" fill="var(--ap-mid)" />
      <path d="M-2-44v10" />
      {index !== 2 && (
        <g transform="translate(40 -37)">
          <circle r="14" stroke={voted ? "var(--ap-vote)" : "var(--ap-pending)"}
            fill={voted ? "var(--ap-vote)" : "var(--ap-ceramic)"} strokeWidth="2.3" />
          {voted
            ? <path d="M-7 0l5 5L7-5" fill="none" stroke="var(--ap-on-vote)" strokeWidth="3.6" />
            : <path d="M0-8V0l6 3" fill="none" stroke="var(--ap-pending)" strokeWidth="3" />}
        </g>
      )}
    </g>
  )
}

export function ApprovalDrawing({ approved }: { approved: boolean }) {
  const id = useId()
  const count = approved ? 2 : 1
  return (
    <svg className="jr-approval" data-split={approved} viewBox="0 0 560 430" fill="none"
      role="img" aria-labelledby={id} aria-describedby={id + "-desc"}>
      <title id={id}>{`Sink trap repair, 150 TRUE. ${count} of 3 approved. ${approved ? "Cost split." : "Waiting."}`}</title>
      <desc id={id + "-desc"}>
        {approved ? "Alex and Sam approved." : "Alex approved. Sam’s vote is pending."} House credit balances.
        {members.map(m => ` ${m.name} ${approved ? m.balance : 100}.`)}
      </desc>
      <g stroke="var(--ap-edge)" strokeWidth="1" opacity=".5">
        <path d="M162 61v86m236-93v93M151 83h-12m270-7h12M10 209h21m498 0h21M20 199v20m520-20v20"
          strokeDasharray="5 3" />
        <path className="ap-guides" d="M10 83h540M10 296h540M84 187v151m392-151v151M280 2v62" />
      </g>
      <SinkTrap />
      <path d="M12 144h140l68 30h35" stroke="var(--ap-ink)" strokeWidth="1.4" />
      <rect x="251" y="170" width="8" height="8" fill="var(--ap-ink)" />
      <g fill="var(--ap-ink)">
        <text x="12" y="56" className="ap-label">Sink trap<tspan x="12" dy="28">repair</tspan></text>
        <text x="12" y="121" className="ap-unit">150 TRUE</text>
        <g textAnchor="end">
          <text x="548" y="54" className="ap-value">{count}/3</text>
          <text x="548" y="81" className="ap-name">approved</text>
          <text x="548" y="119" className="ap-name" fill="var(--ap-state)">{approved ? "Cost split" : "Waiting"}</text>
        </g>
        {members.map((m, i) => (
          <path key={m.name} d={`M${431 + 41 * i} 138h34`} strokeWidth="7"
            stroke={i < count ? "var(--ap-vote)" : "var(--ap-shade)"} />
        ))}
      </g>
      <path d="M280 202v7" stroke="var(--ap-edge)" strokeWidth="2.6" />
      {members.map((m, i) => (
        <g key={m.name}>
          <path d={m.line} stroke={i < count ? "var(--ap-vote)" : "var(--ap-edge)"}
            strokeDasharray={i < count ? undefined : "6 5"} strokeWidth={i < count ? 3.5 : 2} />
          <g transform={`translate(${m.x} 296)`}>
            <Resident index={i} voted={i < count} />
          </g>
          <g textAnchor="middle" fill="var(--ap-ink)">
            <text x={m.x} y="381" className="ap-name">{m.name}</text>
            <text key={approved ? m.balance : 100} x={m.x} y="418" className="ap-value ap-balance">
              {approved ? m.balance : 100}
            </text>
          </g>
        </g>
      ))}
      <path d="M270 209l10-7 10 7-10 7Z" fill="var(--ap-state)" stroke="var(--ap-edge)" strokeWidth="1.5" />
      <path d="M12 346h134m268 0h134" stroke="var(--ap-ink)" />
      <text x="280" y="352" textAnchor="middle" className="ap-caption" fill="var(--ap-ink)">House credit balances</text>
    </svg>
  )
}
