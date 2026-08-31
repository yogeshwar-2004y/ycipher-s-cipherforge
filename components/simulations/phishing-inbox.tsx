"use client";

import { useState } from "react";
import { Mail, ShieldAlert, ShieldCheck, Paperclip, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useMissionStore } from "@/lib/simulations/mission-store";
import { toast } from "sonner";

export interface PhishingEmail {
  id: string;
  from: string;
  fromName: string;
  subject: string;
  preview: string;
  body: string;
  isPhishing: boolean;
  redFlags: string[];
  hasAttachment?: boolean;
}

interface Config {
  emails: PhishingEmail[];
}

export function PhishingInbox({ config }: { config: Config }) {
  const [selectedId, setSelectedId] = useState(config.emails[0]?.id);
  const [verdicts, setVerdicts] = useState<Record<string, "phishing" | "legit">>({});
  const completeTask = useMissionStore((s) => s.completeTask);
  const logAction = useMissionStore((s) => s.logAction);

  const selected = config.emails.find((e) => e.id === selectedId)!;

  function classify(verdict: "phishing" | "legit") {
    if (verdicts[selected.id]) return; // already classified
    const correct = (verdict === "phishing") === selected.isPhishing;
    setVerdicts((v) => ({ ...v, [selected.id]: verdict }));
    logAction(`Classified "${selected.subject}" as ${verdict}`, correct);

    if (correct) {
      toast.success("Correct call.");
    } else {
      toast.error("Not quite — check the debrief for what was missed.");
    }

    const allClassified = config.emails.every(
      (e) => e.id === selected.id || verdicts[e.id]
    );
    if (allClassified) {
      completeTask("classify-all");
    }
  }

  const classifiedCount = Object.keys(verdicts).length;

  return (
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-[280px_1fr] h-[560px]">
        <div className="border-r border-cipher-line overflow-y-auto scrollbar-thin bg-cipher-deep/40">
          <div className="px-4 py-3 border-b border-cipher-line flex items-center justify-between">
            <span className="text-sm font-display font-medium flex items-center gap-2">
              <Mail className="h-4 w-4" /> Inbox
            </span>
            <span className="text-xs cipher-mono text-muted-foreground">{classifiedCount}/{config.emails.length}</span>
          </div>
          {config.emails.map((email) => {
            const verdict = verdicts[email.id];
            return (
              <button
                key={email.id}
                onClick={() => setSelectedId(email.id)}
                className={cn(
                  "w-full text-left px-4 py-3 border-b border-cipher-line/60 transition-colors",
                  selectedId === email.id ? "bg-cipher-violet/10" : "hover:bg-secondary/50"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium truncate">{email.fromName}</span>
                  {verdict && (
                    <span
                      className={cn(
                        "text-[10px] cipher-mono px-1.5 py-0.5 rounded",
                        (verdict === "phishing") === email.isPhishing
                          ? "bg-cipher-success/15 text-cipher-success"
                          : "bg-cipher-danger/15 text-cipher-danger"
                      )}
                    >
                      {(verdict === "phishing") === email.isPhishing ? "correct" : "missed"}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{email.subject}</p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col overflow-y-auto scrollbar-thin">
          <div className="px-6 py-4 border-b border-cipher-line">
            <h3 className="font-display font-medium">{selected.subject}</h3>
            <p className="text-xs text-muted-foreground mt-1 cipher-mono">
              From: {selected.fromName} &lt;{selected.from}&gt;
            </p>
          </div>
          <div className="px-6 py-4 flex-1 text-sm leading-relaxed whitespace-pre-line">
            {selected.body}
            {selected.hasAttachment && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-cipher-line px-3 py-2 text-xs text-muted-foreground">
                <Paperclip className="h-3.5 w-3.5" /> invoice_final.pdf.exe
              </div>
            )}
          </div>

          {verdicts[selected.id] ? (
            <div className="px-6 py-4 border-t border-cipher-line bg-cipher-deep/40">
              <p className="text-xs font-mono uppercase text-muted-foreground mb-2 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" /> Red flags in this message
              </p>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                {selected.redFlags.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="px-6 py-4 border-t border-cipher-line flex items-center gap-3">
              <Button variant="outline" className="flex-1" onClick={() => classify("legit")}>
                <ShieldCheck className="h-4 w-4 text-cipher-success" /> Looks legitimate
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => classify("phishing")}>
                <ShieldAlert className="h-4 w-4 text-cipher-danger" /> This is phishing
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
