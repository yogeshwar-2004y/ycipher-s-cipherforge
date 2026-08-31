"use client";

import { useState } from "react";
import { Lock, FolderLock, Wifi, WifiOff, ShieldCheck, AlertOctagon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMissionStore } from "@/lib/simulations/mission-store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Stage = "infected" | "isolated" | "paid" | "restored" | "resolved";

export function RansomwareDesktop() {
  const [stage, setStage] = useState<Stage>("infected");
  const [networkOn, setNetworkOn] = useState(true);
  const completeTask = useMissionStore((s) => s.completeTask);
  const logAction = useMissionStore((s) => s.logAction);

  function isolate() {
    setNetworkOn(false);
    setStage("isolated");
    completeTask("isolate");
    logAction("Disconnected the infected machine from the network", true);
    toast.success("Machine isolated — the ransomware can no longer spread laterally.");
  }

  function pay() {
    setStage("paid");
    logAction("Chose to pay the ransom", false);
    toast.error("Paying doesn't guarantee decryption, and funds the next attack.");
  }

  function restore() {
    if (networkOn) {
      toast.error("Isolate the machine before restoring — otherwise you'll re-infect the backup.");
      logAction("Attempted restore before isolating", false);
      return;
    }
    setStage("restored");
    completeTask("restore");
    logAction("Restored files from clean backup after isolating", true);
    toast.success("Files restored from last night's clean backup.");
  }

  function callIr() {
    completeTask("call-ir");
    logAction("Engaged the incident response team", true);
    toast.success("IR team engaged — they'll scope the blast radius and preserve evidence.");
    if (stage === "restored") setStage("resolved");
  }

  return (
    <Card className="overflow-hidden">
      <div className="bg-cipher-void p-8 min-h-[420px] relative">
        <div className="absolute top-4 right-4 flex items-center gap-2 text-xs cipher-mono">
          {networkOn ? (
            <span className="flex items-center gap-1 text-cipher-danger">
              <Wifi className="h-3.5 w-3.5" /> Network: connected
            </span>
          ) : (
            <span className="flex items-center gap-1 text-cipher-success">
              <WifiOff className="h-3.5 w-3.5" /> Network: isolated
            </span>
          )}
        </div>

        <div className="grid grid-cols-4 gap-4 max-w-md">
          {["Q3_Financials.xlsx", "Contracts.docx", "Payroll.csv", "Backups.zip"].map((f) => (
            <div key={f} className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "h-12 w-12 rounded-md flex items-center justify-center border",
                  stage === "restored" || stage === "resolved"
                    ? "bg-cipher-success/10 border-cipher-success/30"
                    : "bg-cipher-danger/10 border-cipher-danger/30 animate-pulse-glow"
                )}
              >
                {stage === "restored" || stage === "resolved" ? (
                  <ShieldCheck className="h-5 w-5 text-cipher-success" />
                ) : (
                  <FolderLock className="h-5 w-5 text-cipher-danger" />
                )}
              </div>
              <span className="text-[10px] text-muted-foreground text-center truncate w-16">{f}.locked</span>
            </div>
          ))}
        </div>

        {stage !== "restored" && stage !== "resolved" && (
          <div className="mt-8 max-w-md rounded-lg border border-cipher-danger/40 bg-cipher-danger/10 p-5">
            <div className="flex items-center gap-2 text-cipher-danger font-display font-medium mb-2">
              <Lock className="h-4 w-4" /> Your files have been encrypted
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              All documents on this machine and connected drives have been locked. Pay 2.4 BTC
              within 48 hours or your data is deleted permanently. This is a simulation — no
              real files exist.
            </p>
          </div>
        )}

        {(stage === "restored" || stage === "resolved") && (
          <div className="mt-8 max-w-md rounded-lg border border-cipher-success/40 bg-cipher-success/10 p-5 flex items-center gap-2 text-sm text-cipher-success">
            <ShieldCheck className="h-4 w-4" /> Systems recovered from a clean, offline backup.
          </div>
        )}
      </div>

      <div className="p-6 grid sm:grid-cols-2 gap-3">
        <Button variant="outline" onClick={isolate} disabled={!networkOn}>
          <WifiOff className="h-4 w-4" /> Isolate machine from network
        </Button>
        <Button variant="outline" onClick={callIr}>
          <AlertOctagon className="h-4 w-4" /> Call incident response team
        </Button>
        <Button variant="outline" onClick={restore}>
          <ShieldCheck className="h-4 w-4" /> Restore from clean backup
        </Button>
        <Button variant="destructive" onClick={pay} disabled={stage === "paid"}>
          <Lock className="h-4 w-4" /> Pay the ransom
        </Button>
      </div>
    </Card>
  );
}
