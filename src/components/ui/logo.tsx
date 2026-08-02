import { cn } from "@/lib/utils";

/** The Ascending E mark: three rails (violet/coral/cyan) forming the E. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("h-8 w-8", className)} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#10162F" />
      <path d="M16 20 H44 L38 28 H10 Z" fill="#6C5CFF" />
      <path d="M16 30 H44 L38 38 H10 Z" fill="#FF4F70" />
      <path d="M44 40 H16 L22 48 H50 Z" fill="#20D9FF" />
    </svg>
  );
}

export function Logo({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-heading font-extrabold text-xl", className)}>
      <LogoMark />
      <span className={dark ? "text-cloud-50" : "text-navy-500"}>
        Etudia<span className="text-violet-500">Lab</span>
      </span>
    </span>
  );
}
