"use client"

import { forwardRef, useState } from "react"
import { experimentsSectionContent } from "@/lib/site-content"

const { experimentSchedule, drawingModes, generalNotes } = experimentsSectionContent

export const ExperimentsSection = forwardRef<HTMLElement>(function ExperimentsSection(_, ref) {
  const [isExperimentScheduleOpen, setIsExperimentScheduleOpen] = useState(true)

  return (
    <section
      ref={ref}
      className="py-12 md:py-20 px-5 md:px-10"
      data-section="EXPERIMENTS"
    >
      <div className="border border-border bg-card/50 backdrop-blur-sm max-w-4xl overflow-hidden">
        <button
          type="button"
          onClick={() => setIsExperimentScheduleOpen((isOpen) => !isOpen)}
          className="w-full flex items-center justify-between px-4 md:px-5 py-4 min-h-[52px] bg-secondary/30 hover:bg-secondary/40 active:bg-secondary/50 transition-colors text-left touch-manipulation"
          aria-expanded={isExperimentScheduleOpen}
          aria-controls="experiment-schedule"
        >
          <div className="flex items-baseline gap-3">
            <h2 className="text-xs font-mono font-bold tracking-wide text-foreground">
              {drawingModes.experiments.title}
            </h2>
            <span className="text-[9px] font-mono text-muted-foreground/35 tracking-[0.2em]">
              {drawingModes.experiments.floorLabel}
            </span>
          </div>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className={`text-foreground/50 transition-transform duration-300 ${
              isExperimentScheduleOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        <div className="px-4 md:px-5 py-3 border-t border-b border-border">
          <span className="text-[8px] font-mono text-foreground/35 tracking-[0.18em]">
            {generalNotes.label}
          </span>
          <p className="mt-2 text-[10px] font-mono text-foreground/50 leading-relaxed">
            {generalNotes.body}
          </p>
        </div>

        <div
          id="experiment-schedule"
          className={`overflow-hidden transition-all duration-500 ease-out ${
            isExperimentScheduleOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          {experimentSchedule.map((experiment) => (
            <article
              key={experiment.id}
              className="px-4 md:px-5 py-3 border-b border-border last:border-b-0 hover:bg-secondary/20 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-[9px] font-mono text-muted-foreground/35 tabular-nums mt-0.5">
                    {experiment.id}
                  </span>
                  <div className="flex-1">
                    <h3 className="text-[11px] font-mono font-medium text-foreground tracking-wide">
                      {experiment.title}
                    </h3>
                    <p className="text-[10px] font-mono text-foreground/50 mt-1 leading-relaxed">
                      {experiment.desc}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[8px] font-mono tracking-wider px-1.5 py-0.5 border flex-shrink-0 ${
                    experiment.status === "ACTIVE"
                      ? "border-green-500/30 text-green-600/80"
                      : experiment.status === "PROTOTYPE"
                        ? "border-orange-500/30 text-orange-600/80"
                        : "border-border text-muted-foreground/50"
                  }`}
                >
                  {experiment.status}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
})

ExperimentsSection.displayName = "ExperimentsSection"
