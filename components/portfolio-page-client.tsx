"use client"

import { useRef, useState } from "react"
import { PortfolioShell } from "@/components/portfolio-shell"
import { HeroSection } from "@/components/hero-section"
import { SelectedWorkSection } from "@/components/selected-work-section"
import { ApproachSection } from "@/components/approach-section"
import { LabSection } from "@/components/lab-section"
import { AboutSection } from "@/components/about-section"
import { ContactSection } from "@/components/contact-section"
import type { ViewMode } from "@/lib/site-content"

type Target = "work" | "approach" | "lab" | "about" | "contact"

export function PortfolioPageClient({ initialMode }: { initialMode: ViewMode }) {
  const [mode, setMode] = useState<ViewMode>(initialMode)
  const workRef = useRef<HTMLElement>(null)
  const approachRef = useRef<HTMLElement>(null)
  const labRef = useRef<HTMLElement>(null)
  const aboutRef = useRef<HTMLElement>(null)
  const contactRef = useRef<HTMLElement>(null)

  const refs = { work: workRef, approach: approachRef, lab: labRef, about: aboutRef, contact: contactRef }
  const scrollTo = (target: Target) => refs[target].current?.scrollIntoView({ behavior: "smooth" })

  return (
    <PortfolioShell>
      <HeroSection mode={mode} onModeChange={setMode} onNavigate={(section) => scrollTo(section as Target)} />
      <SelectedWorkSection ref={workRef} mode={mode} />
      <ApproachSection ref={approachRef} mode={mode} />
      <LabSection ref={labRef} />
      <AboutSection ref={aboutRef} />
      <ContactSection ref={contactRef} />
    </PortfolioShell>
  )
}
