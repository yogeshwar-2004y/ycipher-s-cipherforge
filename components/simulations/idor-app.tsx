"use client";

import { useState } from "react";
import { FileText, Lock, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMissionStore } from "@/lib/simulations/mission-store";
import { toast } from "sonner";

interface Invoice {
  id: string;
  owner: string;
  amount: string;
  items: string[];
}

interface Config {
  currentUser: string;
  ownInvoiceId: string;
  invoices: Invoice[];
}

export function IdorApp({ config }: { config: Config }) {
  const [invoiceId, setInvoiceId] = useState(config.ownInvoiceId);
  const [visited, setVisited] = useState<Set<string>>(new Set([config.ownInvoiceId]));
  const [answeredFix, setAnsweredFix] = useState(false);
  const completeTask = useMissionStore((s) => s.completeTask);
  const logAction = useMissionStore((s) => s.logAction);

  const invoice = config.invoices.find((i) => i.id === invoiceId);
  const isOwn = invoiceId === config.ownInvoiceId;

  function goTo(id: string) {
    setInvoiceId(id);
    const nextVisited = new Set(visited).add(id);
    setVisited(nextVisited);

    const foundOther = [...nextVisited].some((v) => v !== config.ownInvoiceId);
    if (foundOther) {
      completeTask("find-idor");
      logAction(`Accessed invoice ${id} belonging to another user`, id !== config.ownInvoiceId);
      if (id !== config.ownInvoiceId) {
        toast.error("You just viewed another customer's invoice — nothing checked that this ID belongs to you.");
      }
    }
  }

  function submitFix(correct: boolean) {
    setAnsweredFix(true);
    logAction("Chose a remediation for the IDOR", correct);
    if (correct) {
      completeTask("propose-fix");
      toast.success("That's the right fix.");
    } else {
      toast.error("That wouldn't fully close the hole — see the debrief.");
    }
  }

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <div className="px-4 py-2 border-b border-cipher-line bg-cipher-deep/60 flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-cipher-danger/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-cipher-amber/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-cipher-success/70" />
          </div>
          <div className="flex-1 flex items-center gap-2 bg-cipher-void rounded px-3 py-1 cipher-mono text-xs text-muted-foreground">
            <Lock className="h-3 w-3" />
            billing.acmecorp.test/invoices?invoice_id=
            <Input
              value={invoiceId}
              onChange={(e) => goTo(e.target.value)}
              className="h-6 w-16 px-1 py-0 border-none bg-transparent cipher-mono text-cipher-cyan"
            />
          </div>
        </div>

        <div className="p-6">
          <p className="text-xs text-muted-foreground mb-4">
            Logged in as <strong className="text-foreground">{config.currentUser}</strong> · your invoice ID is{" "}
            <span className="cipher-mono text-cipher-cyan">{config.ownInvoiceId}</span>
          </p>

          {invoice ? (
            <div className="rounded-lg border border-cipher-line p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="flex items-center gap-2 font-display font-medium">
                  <FileText className="h-4 w-4" /> Invoice {invoice.id}
                </span>
                {!isOwn && (
                  <span className="flex items-center gap-1 text-xs text-cipher-danger">
                    <AlertTriangle className="h-3.5 w-3.5" /> Not your account
                  </span>
                )}
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Billed to</dt>
                  <dd>{invoice.owner}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Total</dt>
                  <dd>{invoice.amount}</dd>
                </div>
              </dl>
              <ul className="mt-4 text-sm text-muted-foreground list-disc list-inside">
                {invoice.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No invoice found for ID "{invoiceId}".</p>
          )}

          <p className="text-xs text-muted-foreground mt-4">
            Try changing the invoice_id in the address bar above to see whose data you can reach.
          </p>
        </div>
      </Card>

      <Card className="p-6">
        <h4 className="text-sm font-display font-medium mb-3">What's the right fix?</h4>
        <div className="grid gap-2">
          <Button variant="outline" className="justify-start" onClick={() => submitFix(false)} disabled={answeredFix}>
            Hide the invoice_id parameter using obfuscated random strings
          </Button>
          <Button variant="outline" className="justify-start" onClick={() => submitFix(true)} disabled={answeredFix}>
            Check server-side that the requested invoice belongs to the logged-in user
          </Button>
          <Button variant="outline" className="justify-start" onClick={() => submitFix(false)} disabled={answeredFix}>
            Add a CAPTCHA before loading any invoice
          </Button>
        </div>
        {answeredFix && (
          <p className="flex items-center gap-2 text-sm text-cipher-success mt-4">
            <CheckCircle2 className="h-4 w-4" /> Ownership must always be verified server-side — the ID itself is never a secret.
          </p>
        )}
      </Card>
    </div>
  );
}
