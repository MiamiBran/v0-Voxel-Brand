import { forwardRef } from "react"
import { approachContent, type ViewMode } from "@/lib/site-content"

const stepGeometry = [
  "md:ml-0 md:w-[72%]",
  "md:ml-[12%] md:w-[72%]",
  "md:ml-[24%] md:w-[72%]",
  "md:ml-[12%] md:w-[72%]",
  "md:ml-0 md:w-[72%]",
]

export const ApproachSection = forwardRef<HTMLElement, { mode: ViewMode }>(function ApproachSection({ mode }, ref) {
  return (
    <section ref={ref} data-section="APPROACH" className="px-5 py-12 scroll-mt-8 md:px-10 md:py-20">
      <div className="max-w-7xl">
        <header className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end border-b border-border pb-6">
          <div>
            <p className="font-mono text-[9px] tracking-[0.14em] text-foreground/52">{approachContent.eyebrow}</p>
            <h2 className="mt-3 text-4xl tracking-[-0.055em] md:text-[3.5rem] md:leading-none">{approachContent.title}</h2>
          </div>
          <p className="font-mono text-[9px] tracking-[0.14em] text-foreground/50">{mode.toUpperCase()} LAYER / {mode === "plan" ? "INTENDED SEQUENCE" : "ACTUAL RESPONSE"}</p>
        </header>

        <ol className="relative mt-9 md:mt-12">
          <svg className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <path d="M36 50 L156 150 L276 250 L156 350 L36 450" fill="none" stroke="#0099B3" strokeWidth="2.5" opacity="0.32" vectorEffect="non-scaling-stroke" />
            <path d="M36 450 L420 450" fill="none" stroke="#0099B3" strokeWidth="2.5" opacity="0.32" vectorEffect="non-scaling-stroke" />
          </svg>
          {approachContent.steps.map((step, index) => (
            <li key={step.num} className={`relative grid grid-cols-[48px_1fr] md:grid-cols-[72px_1fr] border-b border-border py-5 ${stepGeometry[index]}`}>
              <div className="relative">
                <span className="inline-flex h-8 w-8 items-center justify-center bg-cyan-700 text-white font-mono text-[9px]">{step.num}</span>
                {index < approachContent.steps.length - 1 ? <span className="absolute left-4 top-8 h-[calc(100%+20px)] w-px bg-cyan-700/35 md:hidden" aria-hidden="true" /> : null}
              </div>
              <div className="grid gap-2 md:grid-cols-[180px_1fr] md:gap-6">
                <h3 className="font-mono text-[11px] font-bold tracking-[0.1em] leading-tight">{step.name}</h3>
                <p className="text-[14px] leading-relaxed text-foreground/68 md:text-[15px]">{step[mode]}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
})

ApproachSection.displayName = "ApproachSection"
