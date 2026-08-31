import Link from "next/link";
import { ShieldHalf, Terminal, Flame, ArrowRight, Radar, Skull, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

const featureMissions = [
  { icon: Skull, title: "Ransomware Response", desc: "Contain an active infection and make the recovery calls under pressure." },
  { icon: Terminal, title: "IDOR & Injection", desc: "Break a deliberately vulnerable app, then learn exactly why it broke." },
  { icon: Radar, title: "Cyber Kill Chain", desc: "Walk a real intrusion from recon to exfiltration, stage by stage." },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-cipher-void relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-fade opacity-40 pointer-events-none" />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[900px] rounded-full bg-cipher-violet/20 blur-[140px] pointer-events-none" />

      <header className="relative z-10 container flex items-center justify-between py-6">
        <div className="flex items-center gap-2">
          <Flame className="h-6 w-6 text-cipher-violet" />
          <span className="font-display text-lg font-semibold tracking-tight">CipherForge</span>
          <span className="text-xs text-muted-foreground font-mono ml-1">by Ycipher</span>
        </div>
        <nav className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Sign in
          </Link>
          <Button asChild size="sm">
            <Link href="/register">Start training</Link>
          </Button>
        </nav>
      </header>

      <section className="relative z-10 container py-24 md:py-32">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-cipher-line bg-cipher-panel/60 px-3 py-1 text-xs font-mono text-cipher-cyan mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-cipher-cyan animate-pulse-glow" />
            16 sandboxed attack simulations, zero real risk
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-semibold tracking-tight leading-[1.05] text-glow-violet">
            Security training that
            <br />
            <span className="text-cipher-violet">reacts when you fail.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl">
            CipherForge drops you into realistic inboxes, vulnerable apps, and infected
            desktops. Every click has a consequence, every mistake gets explained, and
            every completed mission forges another badge.
          </p>
          <div className="mt-9 flex items-center gap-4">
            <Button asChild size="lg" className="group">
              <Link href="/register">
                Begin first mission
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/login">I already have an account</Link>
            </Button>
          </div>
        </div>

        <div className="mt-24 grid gap-4 md:grid-cols-3">
          {featureMissions.map((m) => (
            <div key={m.title} className="cipher-panel p-6 hover:border-cipher-violet/50 transition-colors">
              <m.icon className="h-5 w-5 text-cipher-cyan mb-4" />
              <h3 className="font-display font-medium mb-1.5">{m.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 container py-10 border-t border-cipher-line flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" /> All simulations run in an isolated sandbox — no real systems are touched.
        </span>
        <span>© 2026 Ycipher</span>
      </footer>
    </main>
  );
}
