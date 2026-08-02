import { cn } from "@/lib/utils";

export type MascotMood = "study" | "practice" | "mastery" | "neutral" | "sad";

const MOOD_COLOR: Record<MascotMood, string> = {
  study: "#6C5CFF",
  practice: "#FF4F70",
  mastery: "#20D9FF",
  neutral: "#10162F",
  sad: "#4B5480",
};

/**
 * EDI, the EtudiaLab mascot — a small ascending-E figure with eyes.
 * Used sparingly: onboarding, empty states, results, encouragement.
 */
export function Mascot({
  mood = "neutral",
  className,
  size = 64,
}: {
  mood?: MascotMood;
  className?: string;
  size?: number;
}) {
  const accent = MOOD_COLOR[mood];
  const smiling = mood !== "sad";

  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      className={cn(className)}
      role="img"
      aria-label={
        mood === "mastery"
          ? "EDI content, maîtrise atteinte"
          : mood === "sad"
            ? "EDI encourageant"
            : "EDI, le mascotte d'EtudiaLab"
      }
    >
      <rect x="10" y="10" width="76" height="76" rx="20" fill="#10162F" />
      <path d="M28 30 H62 L54 40 H20 Z" fill="#6C5CFF" />
      <path d="M28 42 H62 L54 52 H20 Z" fill="#FF4F70" />
      <path d="M62 54 H28 L36 64 H70 Z" fill="#20D9FF" />
      <circle cx="35" cy="46" r="4.5" fill="white" />
      <circle cx="55" cy="46" r="4.5" fill="white" />
      <circle cx="35" cy="46" r="2" fill="#10162F" />
      <circle cx="55" cy="46" r="2" fill="#10162F" />
      {smiling ? (
        <path d="M38 58 Q46 64 54 58" stroke={accent} strokeWidth="3" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M38 61 Q46 56 54 61" stroke={accent} strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
      {mood === "mastery" && (
        <path d="M78 18 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" fill="#FFD84D" />
      )}
    </svg>
  );
}
