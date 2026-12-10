import type { ViewMode } from "@/lib/site-content"

export function ViewModeToggle({ mode, onChange, compact = false }: {
  mode: ViewMode
  onChange: (mode: ViewMode) => void
  compact?: boolean
}) {
  return (
    <div className="inline-flex border border-border bg-background/80" role="group" aria-label="Drawing information layer">
      {(["plan", "field"] as const).map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          aria-pressed={mode === item}
          className={`${compact ? "px-3" : "px-4 md:px-5"} min-h-11 font-mono text-[9px] tracking-[0.18em] transition-colors touch-manipulation ${
            mode === item
              ? "bg-foreground text-background"
              : "text-foreground/55 hover:bg-secondary/50 hover:text-foreground"
          } ${item === "field" ? "border-l border-border" : ""}`}
        >
          {item.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
