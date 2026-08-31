"use client";

import { useState } from "react";
import { Lightbulb, ChevronDown } from "lucide-react";
import { useMissionStore } from "@/lib/simulations/mission-store";
import { cn } from "@/lib/utils";
import type { MissionHint } from "@/types/mission";

export function HintsPanel({ hints }: { hints: MissionHint[] }) {
  const hintsRevealed = useMissionStore((s) => s.hintsRevealed);
  const revealHint = useMissionStore((s) => s.revealHint);
  const [open, setOpen] = useState(false);

  if (hints.length === 0) return null;

  return (
    <div className="cipher-panel p-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-sm font-display font-medium"
      >
        <span className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-cipher-amber" /> Hints
        </span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mt-3 space-y-2">
          {hints.map((hint, i) => {
            const revealed = hintsRevealed.includes(hint.id);
            return (
              <div key={hint.id} className="rounded-md border border-cipher-line p-3 text-sm">
                {revealed ? (
                  <p className="text-muted-foreground">{hint.text}</p>
                ) : (
                  <button
                    onClick={() => revealHint(hint.id)}
                    className="text-cipher-cyan hover:underline text-left"
                  >
                    Reveal hint {i + 1} · costs {hint.cost} XP
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
