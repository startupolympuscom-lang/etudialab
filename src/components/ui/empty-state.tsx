import { Mascot, type MascotMood } from "@/components/ui/mascot";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  mood = "neutral",
  action,
  className,
}: {
  title: string;
  description?: string;
  mood?: MascotMood;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-4 rounded-2xl border border-dashed border-navy-100 bg-white/60 px-6 py-12 text-center", className)}>
      <Mascot mood={mood} size={56} />
      <div>
        <h3 className="font-heading text-lg font-bold text-navy-500">{title}</h3>
        {description && <p className="mt-1 max-w-sm text-sm text-navy-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}
