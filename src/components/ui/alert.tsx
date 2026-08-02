import { cn } from "@/lib/utils";

const TONES = {
  error: "bg-coral-50 text-coral-700 border-coral-100",
  success: "bg-cyan-50 text-cyan-700 border-cyan-100",
  info: "bg-violet-50 text-violet-700 border-violet-100",
  warning: "bg-sunlit-50 text-navy-600 border-sunlit-100",
} as const;

export function Alert({
  tone = "info",
  className,
  children,
}: {
  tone?: keyof typeof TONES;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-xl border px-4 py-3 text-sm font-medium", TONES[tone], className)}>
      {children}
    </div>
  );
}
