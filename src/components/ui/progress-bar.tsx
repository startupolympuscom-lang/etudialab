import { cn } from "@/lib/utils";

const TONES = {
  violet: "bg-violet-500",
  coral: "bg-coral-500",
  cyan: "bg-cyan-500",
  sunlit: "bg-sunlit-500",
} as const;

export function ProgressBar({
  value,
  tone = "cyan",
  label,
  className,
}: {
  value: number;
  tone?: keyof typeof TONES;
  label?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("w-full", className)}>
      {label && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-navy-400">
          <span>{label}</span>
          <span>{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full overflow-hidden rounded-full bg-navy-100"
      >
        <div className={cn("h-full rounded-full transition-[width]", TONES[tone])} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}
