"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff, ShieldCheck, ShieldAlert, ShieldX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useMissionStore } from "@/lib/simulations/mission-store";
import { cn } from "@/lib/utils";

interface Config {
  breachedPasswords: string[];
}

function scorePassword(pw: string) {
  let score = 0;
  if (pw.length >= 8) score += 20;
  if (pw.length >= 12) score += 20;
  if (/[a-z]/.test(pw)) score += 10;
  if (/[A-Z]/.test(pw)) score += 15;
  if (/[0-9]/.test(pw)) score += 15;
  if (/[^A-Za-z0-9]/.test(pw)) score += 20;
  return Math.min(score, 100);
}

function crackTime(pw: string) {
  const poolSize =
    (/[a-z]/.test(pw) ? 26 : 0) +
    (/[A-Z]/.test(pw) ? 26 : 0) +
    (/[0-9]/.test(pw) ? 10 : 0) +
    (/[^A-Za-z0-9]/.test(pw) ? 32 : 0);
  if (!pw || poolSize === 0) return "instantly";
  const combos = Math.pow(poolSize, pw.length);
  const guessesPerSec = 10_000_000_000; // offline GPU attack estimate
  const seconds = combos / guessesPerSec / 2;

  if (seconds < 1) return "instantly";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  const years = seconds / 31536000;
  if (years > 1e6) return "millions of years";
  return `${Math.round(years).toLocaleString()} years`;
}

export function PasswordLab({ config }: { config: Config }) {
  const [pw, setPw] = useState("");
  const [visible, setVisible] = useState(false);
  const [testedWeak, setTestedWeak] = useState(false);
  const [testedStrong, setTestedStrong] = useState(false);
  const [testedBreached, setTestedBreached] = useState(false);
  const completeTask = useMissionStore((s) => s.completeTask);
  const logAction = useMissionStore((s) => s.logAction);

  const strength = useMemo(() => scorePassword(pw), [pw]);
  const isBreached = config.breachedPasswords.some((b) => b.toLowerCase() === pw.toLowerCase());

  function handleChange(v: string) {
    setPw(v);
    const s = scorePassword(v);

    if (s <= 30 && v.length > 0 && !testedWeak) {
      setTestedWeak(true);
      completeTask("test-weak");
      logAction("Tested a weak password", true);
    }
    if (s >= 85 && !testedStrong) {
      setTestedStrong(true);
      completeTask("test-strong");
      logAction("Tested a strong password", true);
    }
    if (config.breachedPasswords.some((b) => b.toLowerCase() === v.toLowerCase()) && !testedBreached) {
      setTestedBreached(true);
      completeTask("test-breached");
      logAction("Discovered a breached password match", true);
    }
  }

  const label = strength < 40 ? "Weak" : strength < 70 ? "Fair" : strength < 90 ? "Strong" : "Excellent";
  const color =
    strength < 40 ? "cipher-danger" : strength < 70 ? "cipher-amber" : strength < 90 ? "cipher-cyan" : "cipher-success";

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <h3 className="font-display font-medium mb-4">Password strength lab</h3>
        <div className="relative">
          <Input
            type={visible ? "text" : "password"}
            placeholder="Type a password to test it..."
            value={pw}
            onChange={(e) => handleChange(e.target.value)}
            className="pr-10 cipher-mono"
          />
          <button
            onClick={() => setVisible((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            type="button"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <div className="mt-4">
          <div className="h-2 rounded-full bg-secondary overflow-hidden">
            <div
              className={cn("h-full transition-all duration-300", `bg-${color}`)}
              style={{ width: `${strength}%`, backgroundColor: `hsl(var(--${color}))` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-sm">
            <span style={{ color: `hsl(var(--${color}))` }} className="font-medium">
              {pw ? label : "Enter a password"}
            </span>
            <span className="text-xs text-muted-foreground cipher-mono">
              Est. offline crack time: {pw ? crackTime(pw) : "—"}
            </span>
          </div>
        </div>

        {isBreached && (
          <div className="mt-4 flex items-center gap-2 text-sm text-cipher-danger bg-cipher-danger/10 border border-cipher-danger/30 rounded-md p-3">
            <ShieldX className="h-4 w-4 shrink-0" />
            This exact password appears in a known breach database. It would be tried first in any credential-stuffing attack.
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h4 className="text-sm font-display font-medium mb-3">Try these to complete the lab</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-cipher-danger" /> A short, common password (e.g. a name + a couple digits)
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-cipher-success" /> A long passphrase mixing case, numbers, and symbols
          </li>
          <li className="flex items-center gap-2">
            <ShieldX className="h-4 w-4 text-cipher-magenta" /> One of the breached passwords: {config.breachedPasswords.join(", ")}
          </li>
        </ul>
      </Card>
    </div>
  );
}
