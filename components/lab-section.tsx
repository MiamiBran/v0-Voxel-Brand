import { forwardRef } from "react"
import { labContent } from "@/lib/site-content"

export const LabSection = forwardRef<HTMLElement>(function LabSection(_, ref) {
  return (
    <section ref={ref} data-section="LAB" className="px-5 py-12 scroll-mt-8 md:px-10 md:py-20">
      <div className="max-w-7xl">
        <header className="border-b border-border pb-6">
          <p className="font-mono text-[9px] tracking-[0.14em] text-foreground/52">{labContent.eyebrow}</p>
          <h2 className="mt-3 max-w-3xl text-4xl tracking-[-0.055em] md:text-[3.5rem] md:leading-none">{labContent.title}</h2>
        </header>

        <div className="relative mt-8 border-l border-border pl-5 md:min-h-[470px] md:pl-8">
          <div className="absolute left-0 top-0 h-3 w-3 -translate-x-[6px] bg-emerald-700" aria-hidden="true" />
          <div className="lab-signal-mark" aria-hidden="true">F3</div>
          <article className="md:w-[48%] border-t border-border pt-4">
            <div className="flex justify-between gap-3 font-mono text-[9px] tracking-[0.12em]"><span className="text-foreground/46">{labContent.items[0].id}</span><span className="border border-border px-2 py-1">{labContent.items[0].classification}</span></div>
            <h3 className="mt-8 text-2xl md:text-3xl tracking-[-0.03em]">{labContent.items[0].title}</h3>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-foreground/64">{labContent.items[0].description}</p>
          </article>

          <div className="mt-10 md:mt-0 md:absolute md:left-[42%] md:top-[38%] md:w-[58%] grid gap-8 md:grid-cols-[0.82fr_1.18fr]">
            {labContent.items.slice(1).map((item, index) => (
              <article key={item.id} className={`border-t border-border pt-4 ${index === 1 ? "md:translate-y-10" : ""}`}>
                <div className="flex justify-between gap-3 font-mono text-[9px] tracking-[0.12em]"><span className="text-foreground/46">{item.id}</span><span className="border border-border px-2 py-1">{item.classification}</span></div>
                <h3 className="mt-7 text-xl tracking-[-0.02em]">{item.title}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-foreground/64">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
})

LabSection.displayName = "LabSection"
