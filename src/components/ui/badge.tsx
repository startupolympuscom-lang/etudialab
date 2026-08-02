import { cn } from "@/lib/utils";

const TONES = {
  violet: "bg-violet-50 text-violet-700",
  coral: "bg-coral-50 text-coral-700",
  cyan: "bg-cyan-50 text-cyan-700",
  sunlit: "bg-sunlit-50 text-navy-500",
  neutral: "bg-navy-100 text-navy-500",
  success: "bg-cyan-50 text-cyan-700",
  warning: "bg-sunlit-100 text-navy-500",
  danger: "bg-coral-50 text-coral-700",
} as const;

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: keyof typeof TONES;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", TONES[tone], className)}>
      {children}
    </span>
  );
}
