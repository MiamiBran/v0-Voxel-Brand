"use client"

import { forwardRef } from "react"
import { contactSectionContent } from "@/lib/site-content"

export const ContactSection = forwardRef<HTMLElement>(function ContactSection(_, ref) {
  return (
    <section ref={ref} data-section="CONTACT" className="px-5 pb-12 scroll-mt-8 md:px-10 md:pb-20">
      <div className="max-w-7xl border-b border-border">
        <div className="grid md:grid-cols-[1.35fr_0.65fr]">
          <div className="py-10 md:border-r md:border-border md:px-8 md:py-14">
            <p className="font-mono text-[9px] tracking-[0.14em] text-foreground/52">CONTACT / F4</p>
            <h2 className="mt-4 max-w-3xl text-4xl leading-[0.98] tracking-[-0.055em] md:text-[3.55rem]">Bring me the work that needs an owner.</h2>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-foreground/68">{contactSectionContent.generalNotes.body}</p>
            <a href={contactSectionContent.primaryContact.href} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-11 items-center border-b border-foreground/45 font-mono text-[9px] tracking-[0.12em] hover:text-accent">{contactSectionContent.primaryContact.label} ↗</a>
          </div>

          <div className="border border-border bg-card md:border-y-0 md:border-r-0">
            <div className="border-b border-border px-4 py-3 font-mono text-[9px] tracking-[0.12em] text-foreground/52">TITLE BLOCK / CONTACT</div>
            <dl className="font-mono text-[9px]">
              <div className="grid grid-cols-[92px_1fr] border-b border-border"><dt className="p-3 border-r border-border text-foreground/35">NAME</dt><dd className="p-3">BRANDON BARTLETT</dd></div>
              <div className="grid grid-cols-[92px_1fr] border-b border-border"><dt className="p-3 border-r border-border text-foreground/35">ROLE</dt><dd className="p-3">FIELD LEADER / SYSTEMS BUILDER</dd></div>
              <div className="grid grid-cols-[92px_1fr] border-b border-border"><dt className="p-3 border-r border-border text-foreground/35">SCOPE</dt><dd className="p-3 leading-relaxed">CONSTRUCTION LEADERSHIP / FIELD SYSTEMS / PRODUCT OPERATIONS / IMPLEMENTATION</dd></div>
              <div className="grid grid-cols-[92px_1fr]"><dt className="p-3 border-r border-border text-foreground/35">LINKS</dt><dd className="p-2 flex flex-wrap gap-1">{contactSectionContent.contactLinks.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="min-h-10 px-2 inline-flex items-center hover:bg-secondary/45">{link.label} ↗</a>)}</dd></div>
            </dl>
          </div>
        </div>

        <footer className="grid gap-2 sm:grid-cols-3 border-t border-border px-3 py-3 font-mono text-[9px] tracking-[0.14em] text-foreground/44">
          <span>{contactSectionContent.documentStamp.name}</span>
          <span className="sm:text-center">{contactSectionContent.documentStamp.ending}</span>
          <span className="sm:text-right">{contactSectionContent.documentStamp.year}</span>
        </footer>
      </div>
    </section>
  )
})

ContactSection.displayName = "ContactSection"
