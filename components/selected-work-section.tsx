"use client"

import { forwardRef, useState } from "react"
import { useTheme } from "next-themes"
import { FieldSequencePlate, TechnicalArchitecturePlate } from "@/components/evidence-plates"
import { useHydrated } from "@/hooks/use-hydrated"
import { selectedWorkContent, type ViewMode } from "@/lib/site-content"

function EvidencePlate({ projectId }: { projectId: string }) {
  return projectId === "WTH-01" ? <FieldSequencePlate /> : <TechnicalArchitecturePlate />
}

export const SelectedWorkSection = forwardRef<HTMLElement, { mode: ViewMode }>(function SelectedWorkSection({ mode }, ref) {
  const [openId, setOpenId] = useState(selectedWorkContent.projects[0].id)
  const [evidenceOpen, setEvidenceOpen] = useState(true)
  const { resolvedTheme } = useTheme()
  const isDark = useHydrated() && resolvedTheme === "dark"
  const selected = selectedWorkContent.projects.find((project) => project.id === openId)
  const projectAccent = (project: (typeof selectedWorkContent.projects)[number]) => (
    isDark ? project.accent.dark : project.accent.light
  )
  const workAccent = selected ? projectAccent(selected) : projectAccent(selectedWorkContent.projects[0])

  const selectProject = (projectId: string) => {
    setOpenId(projectId)
  }

  const closeProject = () => {
    setOpenId("")
    setEvidenceOpen(false)
  }

  return (
    <section ref={ref} data-section="WORK" className="px-5 py-12 scroll-mt-8 md:px-10 md:py-20">
      <div className="max-w-7xl">
        <header className="grid gap-4 border-b border-border pb-6 md:grid-cols-[0.8fr_1.2fr] md:items-end">
          <div>
            <p className="font-mono text-[9px] tracking-[0.11em] text-foreground/52">{selectedWorkContent.eyebrow}</p>
            <h2 className="mt-3 text-4xl tracking-[-0.055em] md:text-[3.5rem] md:leading-none">{selectedWorkContent.title}</h2>
          </div>
          <p className="font-mono text-[10px] leading-relaxed text-foreground/62 md:max-w-md md:justify-self-end">{selectedWorkContent.intro}</p>
        </header>

        <div className="hidden border-b border-border md:grid md:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.72fr)]">
          <div className="relative min-h-[700px] overflow-hidden border-r border-border px-6 py-8">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M80 126 L540 350"
                fill="none"
                stroke={projectAccent(selectedWorkContent.projects[0])}
                strokeWidth={openId === selectedWorkContent.projects[0].id ? "4.5" : "2"}
                opacity={openId === selectedWorkContent.projects[0].id ? "0.7" : "0.18"}
                vectorEffect="non-scaling-stroke"
                style={{ transition: "opacity 180ms cubic-bezier(.2,.8,.2,1), stroke-width 180ms cubic-bezier(.2,.8,.2,1)" }}
              />
              <path
                d="M540 350 L928 650"
                fill="none"
                stroke={projectAccent(selectedWorkContent.projects[1])}
                strokeWidth={openId === selectedWorkContent.projects[1].id ? "4.5" : "2"}
                opacity={openId === selectedWorkContent.projects[1].id ? "0.7" : "0.18"}
                vectorEffect="non-scaling-stroke"
                style={{ transition: "opacity 180ms cubic-bezier(.2,.8,.2,1), stroke-width 180ms cubic-bezier(.2,.8,.2,1)" }}
              />
              <circle cx="80" cy="126" r="6" fill={projectAccent(selectedWorkContent.projects[0])} opacity="0.8" />
              <circle cx="540" cy="350" r="6" fill={projectAccent(selectedWorkContent.projects[1])} opacity="0.8" />
              <rect x="920" y="642" width="16" height="16" fill="none" stroke={projectAccent(selectedWorkContent.projects[1])} strokeWidth="2" opacity="0.8" />
            </svg>
            <div className="absolute bottom-0 left-[8%] top-0 w-px bg-border/55" aria-hidden="true" />
            <div className="absolute bottom-[18%] left-[55%] top-0 w-px bg-border/35" aria-hidden="true" />
            <div className="absolute left-0 right-0 top-[52%] h-px bg-border/35" aria-hidden="true" />
            <div className="work-folio-mark" aria-hidden="true">F1</div>
            <p className="relative font-mono text-[9px] tracking-[0.1em] text-foreground/46">PROJECT MARKERS / SELECT TO INSPECT</p>

            <div className="relative mt-10 space-y-10">
              {selectedWorkContent.projects.map((project, index) => {
                const active = project.id === openId
                const accent = projectAccent(project)
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => selectProject(project.id)}
                    aria-pressed={active}
                    aria-controls="work-inspector"
                    className={"group block text-left " + (index === 0 ? "w-[78%]" : "ml-[18%] w-[70%]")}
                  >
                    <span
                      className="block h-[3px] transition-[width] duration-200"
                      style={{ width: active ? "100%" : "34%", backgroundColor: accent }}
                    />
                    <span className="block border-b border-l border-border px-5 py-5 transition-colors group-hover:bg-secondary/24 group-focus-visible:bg-secondary/24">
                      <span className="flex items-center gap-3 font-mono text-[9px] tracking-[0.08em]">
                        <span className="text-foreground/48">{project.id}</span>
                        <span style={{ color: accent }}>{project.lane}</span>
                        <span className="ml-auto text-foreground/48">{project.classification}</span>
                      </span>
                      <strong className="mt-4 block text-2xl font-normal tracking-[-0.04em]">{project.title}</strong>
                      <span className="mt-2 block font-mono text-[9px] text-foreground/52">{project.role}</span>
                      <span className="mt-3 block text-[14px] leading-relaxed text-foreground/68">{project.summary}</span>
                      <span className="mt-4 inline-block border-b border-foreground/35 pb-1 font-mono text-[9px] tracking-[0.12em]">
                        {active ? "DETAIL OPEN" : "OPEN DETAIL"} ↗
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="relative ml-[8%] mt-16 max-w-lg border-t border-dashed border-foreground/30 pt-3">
              <p className="font-mono text-[9px] leading-relaxed tracking-[0.08em] text-foreground/52">
                FIELD CONSEQUENCE → OPERATING METHOD → PRODUCT TRANSLATION
              </p>
            </div>
          </div>

          <aside
            id="work-inspector"
            className="work-inspector sticky top-6 m-5 self-start border border-border bg-card shadow-[7px_8px_0_color-mix(in_oklab,var(--border)_35%,transparent)]"
            aria-live="polite"
          >
            <div className="flex min-h-10 items-center justify-between gap-3 border-b border-border px-3">
              <span className="font-mono text-[9px] tracking-[0.1em]" style={{ color: workAccent }}>OPEN DETAIL / {mode.toUpperCase()}</span>
              {selected ? (
                <button type="button" onClick={closeProject} className="inline-flex min-h-10 min-w-10 items-center justify-center font-mono text-[12px] text-foreground/48 hover:text-foreground" aria-label="Close project detail">×</button>
              ) : null}
            </div>
            {selected ? (
              <div className="p-4">
                <p className="font-mono text-[9px] tracking-[0.08em] text-foreground/52">{selected.id} / {selected.title}</p>
                <h3 className="mt-3 text-xl leading-snug tracking-[-0.025em]">{selected[mode].headline}</h3>
                <dl className="mt-4 border-t border-border">
                  {selected[mode].items.map(([label, value]) => (
                    <div key={label} className="border-b border-border/75 py-3">
                      <dt className="font-mono text-[9px] tracking-[0.08em] text-foreground/52">{label}</dt>
                      <dd className="mt-1 text-[13px] leading-relaxed text-foreground/70">{value}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  onClick={() => setEvidenceOpen((value) => !value)}
                  aria-expanded={evidenceOpen}
                  aria-controls="work-evidence-plate-desktop"
                  className="group mt-5 inline-flex min-h-11 w-full items-center justify-between border-t border-foreground/40 pt-3 font-mono text-[9px] tracking-[0.11em]"
                >
                  <span>{evidenceOpen ? "CLOSE EVIDENCE PLATE" : "OPEN EVIDENCE PLATE"}</span>
                  <span aria-hidden="true">{evidenceOpen ? "−" : "+"}</span>
                </button>
              </div>
            ) : (
              <p className="p-4 font-mono text-[9px] leading-relaxed text-foreground/52">Select a project marker to inspect its {mode.toUpperCase()} layer.</p>
            )}
          </aside>
        </div>

        {selected && evidenceOpen ? (
          <div id="work-evidence-plate-desktop" data-project={selected.id} className="evidence-foldout hidden md:block">
            <EvidencePlate projectId={selected.id} />
          </div>
        ) : null}

        <div className="border-b border-border md:hidden">
          {selectedWorkContent.projects.map((project) => {
            const active = project.id === openId
            const accent = projectAccent(project)
            return (
              <article key={project.id} className="border-b border-border py-7 last:border-b-0">
                <div className="h-[3px] w-20" style={{ backgroundColor: accent }} />
                <div className="mt-4 flex justify-between gap-3 font-mono text-[9px] tracking-[0.08em]">
                  <span style={{ color: accent }}>{project.lane}</span>
                  <span className="text-foreground/42">{project.classification}</span>
                </div>
                <h3 className="mt-4 text-2xl tracking-[-0.035em]">{project.title}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-foreground/68">{project.summary}</p>
                <button
                  type="button"
                  onClick={() => active ? closeProject() : selectProject(project.id)}
                  className="mt-4 min-h-11 border-b border-foreground/35 font-mono text-[9px] tracking-[0.1em]"
                  aria-expanded={active}
                >
                  {active ? "CLOSE DETAIL −" : "OPEN DETAIL +"}
                </button>
                {active ? (
                  <div className="mt-4 border-y border-border py-4">
                    <p className="text-lg leading-snug tracking-[-0.02em]">{project[mode].headline}</p>
                    <dl className="mt-4 border-t border-border">
                      {project[mode].items.map(([label, value]) => (
                        <div key={label} className="border-b border-border py-3">
                          <dt className="font-mono text-[9px] tracking-[0.08em] text-foreground/52">{label}</dt>
                          <dd className="mt-1 text-[13px] leading-relaxed text-foreground/70">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <button
                      type="button"
                      onClick={() => setEvidenceOpen((value) => !value)}
                      aria-expanded={evidenceOpen}
                      aria-controls={project.id + "-evidence-mobile"}
                      className="mt-5 inline-flex min-h-11 w-full items-center justify-between border-t border-foreground/40 pt-3 font-mono text-[9px] tracking-[0.1em]"
                    >
                      <span>{evidenceOpen ? "CLOSE EVIDENCE PLATE" : "OPEN EVIDENCE PLATE"}</span>
                      <span aria-hidden="true">{evidenceOpen ? "−" : "+"}</span>
                    </button>
                    {evidenceOpen ? (
                      <div id={project.id + "-evidence-mobile"} data-project={project.id} className="evidence-foldout mt-5">
                        <EvidencePlate projectId={project.id} />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
})

SelectedWorkSection.displayName = "SelectedWorkSection"
