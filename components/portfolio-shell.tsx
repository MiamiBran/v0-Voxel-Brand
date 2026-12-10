"use client"

import { type ReactNode, createContext, useCallback, useContext, useEffect, useState } from "react"

export const RotationContext = createContext<{
  isAutoRotating: boolean
  toggleRotation: () => void
  rotationAngle: number
  setRotationAngle: (angle: number) => void
}>({
  isAutoRotating: true,
  toggleRotation: () => {},
  rotationAngle: 0,
  setRotationAngle: () => {},
})

export function useRotation() {
  return useContext(RotationContext)
}

export function PortfolioShell({ children }: { children: ReactNode }) {
  const [scrollPercent, setScrollPercent] = useState(0)
  const [isAutoRotating, setIsAutoRotating] = useState(true)
  const [rotationAngle, setRotationAngle] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const total = document.body.scrollHeight - window.innerHeight
      setScrollPercent(total > 0 ? Math.round((window.scrollY / total) * 100) : 0)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const toggleRotation = useCallback(() => setIsAutoRotating((value) => !value), [])

  return (
    <RotationContext.Provider value={{ isAutoRotating, toggleRotation, rotationAngle, setRotationAngle }}>
      <div className="portfolio-sheet relative min-h-[100dvh] bg-background grid-paper paper-texture">
        <div
          role="progressbar"
          aria-label="Page scroll progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={scrollPercent}
          className="fixed inset-x-0 top-0 z-50 h-px bg-border/45"
        >
          <div className="h-full bg-foreground/70 transition-[width] duration-150" style={{ width: `${scrollPercent}%` }} />
        </div>

        <div className="portfolio-sheet__rail absolute inset-y-0 left-2.5 md:left-6 z-20 w-px bg-border/65 pointer-events-none" aria-hidden="true" />

        <main className="portfolio-sheet__content pl-5 md:pl-12 py-4 relative z-10">{children}</main>
      </div>
    </RotationContext.Provider>
  )
}
