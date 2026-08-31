"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMissionStore } from "@/lib/simulations/mission-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const STAGES = [
  { id: "recon", label: "Reconnaissance" },
  { id: "weaponization", label: "Weaponization" },
  { id: "delivery", label: "Delivery" },
  { id: "exploitation", label: "Exploitation" },
  { id: "installation", label: "Installation" },
  { id: "c2", label: "Command & Control" },
  { id: "actions", label: "Actions on Objectives" },
] as const;

interface Evidence {
  id: string;
  log: string;
  stageId: (typeof STAGES)[number]["id"];
}

interface Config {
  evidence: Evidence[];
}

export function KillChainMap({ config }: { config: Config }) {
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [activeEvidence, setActiveEvidence] = useState(config.evidence[0]?.id ?? "");
  const completeTask = useMissionStore((s) => s.completeTask);
  const logAction = useMissionStore((s) => s.logAction);

  const unplaced = config.evidence.filter((e) => !placed[e.id]);

  function place(stageId: string) {
    const ev = config.evidence.find((e) => e.id === activeEvidence);
    if (!ev) return;
    const correct = ev.stageId === stageId;
    setPlaced((p) => ({ ...p, [ev.id]: stageId }));
    logAction(`Placed evidence on "${STAGES.find((s) => s.id === stageId)?.label}"`, correct);

    if (correct) toast.success("Correctly placed.");
    else toast.error("Not quite the right stage — check the debrief.");

    const remaining = config.evidence.filter((e) => e.id !== ev.id && !placed[e.id]);
    if (remaining.length > 0) {
      setActiveEvidence(remaining[0].id);
    } else {
      completeTask("map-all-evidence");
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-[900px]">
          {STAGES.map((stage, i) => (
            <div key={stage.id} className="flex-1 flex items-center">
              <button
                onClick={() => activeEvidence && place(stage.id)}
                disabled={!activeEvidence}
                className={cn(
                  "flex-1 rounded-lg border p-3 text-center transition-colors",
                  activeEvidence
                    ? "border-cipher-violet/40 hover:bg-cipher-violet/10 cursor-pointer"
                    : "border-cipher-line cursor-default"
                )}
              >
                <p className="text-[10px] cipher-mono text-muted-foreground mb-1">0{i + 1}</p>
                <p className="text-xs font-medium">{stage.label}</p>
                <div className="mt-2 space-y-1">
                  {Object.entries(placed)
                    .filter(([, s]) => s === stage.id)
                    .map(([evId]) => {
                      const ev = config.evidence.find((e) => e.id === evId)!;
                      const correct = ev.stageId === stage.id;
                      return (
                        <Badge key={evId} variant={correct ? "success" : "danger"} className="block truncate">
                          {ev.log.slice(0, 16)}…
                        </Badge>
                      );
                    })}
                </div>
              </button>
              {i < STAGES.length - 1 && <div className="h-px w-3 bg-cipher-line shrink-0" />}
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h4 className="text-sm font-display font-medium mb-3">
          Evidence queue {unplaced.length === 0 && "— all placed"}
        </h4>
        {unplaced.length > 0 ? (
          <div className="space-y-2">
            {unplaced.map((ev) => (
              <button
                key={ev.id}
                onClick={() => setActiveEvidence(ev.id)}
                className={cn(
                  "w-full text-left rounded-md border p-3 text-sm cipher-mono transition-colors",
                  activeEvidence === ev.id
                    ? "border-cipher-cyan bg-cipher-cyan/10 text-cipher-cyan"
                    : "border-cipher-line text-muted-foreground hover:bg-secondary/50"
                )}
              >
                {ev.log}
              </button>
            ))}
            <p className="text-xs text-muted-foreground pt-2">
              Selected log highlighted above — click a stage on the timeline to place it there.
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Every log line has been mapped to a stage. Review the timeline for any mistakes before submitting.
          </p>
        )}
      </Card>
    </div>
  );
}
