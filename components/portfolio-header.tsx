"use client"

import { useTheme } from "next-themes"
import { useHydrated } from "@/hooks/use-hydrated"
import { portfolioHeaderContent } from "@/lib/site-content"

interface PortfolioHeaderProps {
  onOperationsClick: () => void
  onSystemsClick: () => void
  onExperimentsClick: () => void
  onContactClick: () => void
}

export function PortfolioHeader({
  onOperationsClick,
  onSystemsClick,
  onExperimentsClick,
  onContactClick 
}: PortfolioHeaderProps) {
  const { resolvedTheme } = useTheme()
  const isDark = useHydrated() && resolvedTheme === "dark"
  const getColor = (colors: { light: string; dark: string }) => isDark ? colors.dark : colors.light
  const handlers = {
    operations: onOperationsClick,
    systems: onSystemsClick,
    experiments: onExperimentsClick,
    contact: onContactClick,
  }

  const indexEntries = portfolioHeaderContent.indexEntries.map((item) => ({
    ...item,
    color: getColor(item.color),
    onClick: handlers[item.target as keyof typeof handlers],
  }))
  const contactColor = getColor(portfolioHeaderContent.contactEntry.color)

  return (
    <header data-section="HEADER">
      <div className="px-5 md:px-10 py-4 md:py-6">
        <div className="border border-border bg-card/60 backdrop-blur-sm max-w-4xl">
          {/* Metadata row */}
          <div className="border-b border-border flex flex-wrap text-[8px] font-mono text-foreground/40 tracking-[0.15em]">
            <span className="px-3 py-1.5 border-r border-border">{portfolioHeaderContent.drawingNotes.projection}</span>
            <span className="px-3 py-1.5 border-r border-border hidden sm:block">{portfolioHeaderContent.drawingNotes.substrate}</span>
            <span className="px-3 py-1.5 ml-auto">{portfolioHeaderContent.drawingNotes.drawingNumber}</span>
          </div>

          {/* Main area */}
          <div className="flex flex-col md:flex-row md:items-stretch">
            {/* Title */}
            <div className="flex-1 px-5 py-5 md:px-6 md:py-6 md:border-r md:border-border">
              <h1 className="text-[1.7rem] md:text-[2.15rem] font-mono font-bold tracking-[-0.04em] text-foreground">
                {portfolioHeaderContent.name}
              </h1>
              <p className="text-[10px] md:text-[10.5px] font-mono text-foreground/60 mt-2 tracking-[0.1em]">
                {portfolioHeaderContent.subtitle}
              </p>
              <p className="mt-3 max-w-xl text-[13px] md:text-[14px] font-mono leading-[1.55] tracking-[0.01em] text-foreground/78">
                {portfolioHeaderContent.thesis}
              </p>
            </div>

            {/* Nav panel */}
            <div className="border-t md:border-t-0 border-border flex flex-col min-w-[180px]">
              <div className="border-b border-border px-4 py-1 text-[8px] font-mono text-foreground/40 tracking-[0.2em]">
                {portfolioHeaderContent.contactEntry.indexLabel}
              </div>

              <nav className="flex flex-wrap md:flex-col flex-1">
                {indexEntries.map((item) => (
                  <button
                    key={item.num}
                    onClick={item.onClick}
                    className="flex items-center gap-2 px-4 py-3 min-h-[48px] text-left group border-r md:border-r-0 md:border-b border-border last:border-r-0 hover:bg-secondary/40 active:bg-secondary/50 transition-colors touch-manipulation"
                  >
                    <div 
                      className="w-2 h-2 border border-border/50 group-hover:scale-110 transition-transform flex-shrink-0" 
                      style={{ backgroundColor: item.color }} 
                    />
                    <span className="text-[9px] font-mono text-foreground/40">{item.num}</span>
                    <span className="text-[10px] font-mono tracking-[0.1em] text-foreground/80 group-hover:text-foreground transition-colors">
                      {item.label}
                    </span>
                  </button>
                ))}

                <button
                  onClick={onContactClick}
                  className="flex-1 flex items-center gap-2 px-4 py-3 min-h-[48px] text-left group hover:bg-secondary/40 active:bg-secondary/50 transition-colors touch-manipulation"
                >
                  <div
                    className="w-2 h-2 border border-border/50 group-hover:scale-110 transition-transform flex-shrink-0"
                    style={{ backgroundColor: contactColor }}
                  />
                  <span className="text-[9px] font-mono text-foreground/40">{portfolioHeaderContent.contactEntry.num}</span>
                  <span className="text-[10px] font-mono tracking-[0.1em] text-foreground/80 group-hover:text-foreground transition-colors">
                    {portfolioHeaderContent.contactEntry.label}
                  </span>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
