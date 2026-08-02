import { cn } from "@/lib/utils";

const RAIL_COLORS = ["bg-violet-500", "bg-coral-500", "bg-cyan-500"] as const;

/** Three angled rails used as a section divider / brand flourish. */
export function RailDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5 w-16", className)} aria-hidden="true">
      {RAIL_COLORS.map((color, i) => (
        <div
          key={color}
          className={cn("h-2 skew-x-[-20deg]", color)}
          style={{ width: `${100 - i * 15}%` }}
        />
      ))}
    </div>
  );
}

/** Skeleton loading state styled as three shimmering rails. */
export function RailLoader({ className, label = "Chargement…" }: { className?: string; label?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 w-40", className)} role="status" aria-label={label}>
      {RAIL_COLORS.map((color, i) => (
        <div key={color} className="h-2.5 skew-x-[-20deg] overflow-hidden rounded-sm bg-navy-100/60" style={{ width: `${100 - i * 12}%` }}>
          <div className={cn("h-full w-1/2 animate-rail-shimmer opacity-70", color)} />
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

const STAGES = [
  { key: "study", label: "Étudier", color: "bg-violet-500", text: "text-violet-600" },
  { key: "practice", label: "Pratiquer", color: "bg-coral-500", text: "text-coral-600" },
  { key: "mastery", label: "Maîtriser", color: "bg-cyan-500", text: "text-cyan-700" },
] as const;

export type Stage = (typeof STAGES)[number]["key"];

/** Study → Practice → Mastery progress indicator for a single module. */
export function StageProgress({ current, className }: { current: Stage; className?: string }) {
  const currentIndex = STAGES.findIndex((s) => s.key === current);
  return (
    <ol className={cn("flex items-center gap-2", className)}>
      {STAGES.map((stage, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        return (
          <li key={stage.key} className="flex items-center gap-2">
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
                done && "bg-navy-500/5 text-navy-500",
                active && `${stage.color} text-white`,
                !done && !active && "bg-navy-100/60 text-navy-400"
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", active ? "bg-white" : done ? stage.color : "bg-navy-400/40")} />
              {stage.label}
            </span>
            {i < STAGES.length - 1 && <span className="h-px w-4 bg-navy-100" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
