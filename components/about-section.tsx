import { forwardRef } from "react"
import { aboutContent } from "@/lib/site-content"

export const AboutSection = forwardRef<HTMLElement>(function AboutSection(_, ref) {
  return (
    <section ref={ref} data-section="ABOUT" className="px-5 pt-12 scroll-mt-8 md:px-10 md:pt-20">
      <div className="max-w-7xl border-y border-border">
        <div className="grid md:grid-cols-[1.35fr_0.65fr]">
          <div className="py-9 md:border-r md:border-border md:px-8 md:py-12">
            <p className="font-mono text-[9px] tracking-[0.14em] text-foreground/52">{aboutContent.eyebrow}</p>
            <h2 className="mt-4 max-w-3xl text-4xl leading-[0.98] tracking-[-0.055em] md:text-[3.55rem]">{aboutContent.title}</h2>
            <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-foreground/70 md:text-[17px]">{aboutContent.body}</p>
          </div>

          <div className="border-t md:border-t-0 border-border">
            <div className="border-b border-border px-4 py-3 font-mono text-[9px] tracking-[0.12em] text-foreground/52">ROLE FIT / CURRENT POSITIONING</div>
            <ul>
              {aboutContent.fit.map((item, index) => (
                <li key={item} className="min-h-12 px-4 py-3 border-b border-border flex items-center gap-3 text-[14px]"><span className="font-mono text-[9px] text-foreground/42">0{index + 1}</span>{item}</li>
              ))}
            </ul>
            <p className="p-4 font-mono text-[9px] leading-relaxed text-foreground/52">SOURCE NOTE / {aboutContent.note}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 border-t border-border font-mono text-[9px] tracking-[0.11em] text-foreground/46">
          <span className="px-3 py-2 border-r border-border">SHEET A-01</span>
          <span className="px-3 py-2 border-r border-border text-center">PROFESSIONAL CONTEXT</span>
          <span className="px-3 py-2 text-right">REVIEW STATE</span>
        </div>
      </div>
    </section>
  )
})

AboutSection.displayName = "AboutSection"
