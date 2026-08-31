import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// XP required to reach a given level follows a mild curve so early levels
// come quickly (keeps new users motivated) and later levels take longer.
export function xpForLevel(level: number): number {
  return Math.round(100 * Math.pow(level, 1.55));
}

export function levelFromXp(xp: number): { level: number; currentLevelXp: number; nextLevelXp: number } {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  return {
    level,
    currentLevelXp: xp - xpForLevel(level),
    nextLevelXp: xpForLevel(level + 1) - xpForLevel(level),
  };
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function difficultyColor(difficulty: string): string {
  switch (difficulty) {
    case "EASY":
      return "text-cipher-success border-cipher-success/40 bg-cipher-success/10";
    case "MEDIUM":
      return "text-cipher-amber border-cipher-amber/40 bg-cipher-amber/10";
    case "HARD":
      return "text-cipher-magenta border-cipher-magenta/40 bg-cipher-magenta/10";
    case "EXPERT":
      return "text-cipher-danger border-cipher-danger/40 bg-cipher-danger/10";
    default:
      return "text-muted-foreground border-border bg-muted";
  }
}
