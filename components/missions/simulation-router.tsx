"use client";

import { PasswordLab } from "@/components/simulations/password-lab";
import { PhishingInbox } from "@/components/simulations/phishing-inbox";
import { IdorApp } from "@/components/simulations/idor-app";
import { InjectionApp } from "@/components/simulations/injection-app";
import { RansomwareDesktop } from "@/components/simulations/ransomware-desktop";
import { KillChainMap } from "@/components/simulations/kill-chain-map";

// New simulation types are added in exactly one place: build the component
// under /components/simulations, then register it here.
export function SimulationRouter({ type, config }: { type: string; config: any }) {
  switch (type) {
    case "PASSWORD_LAB":
      return <PasswordLab config={config} />;
    case "PHISHING_INBOX":
    case "BEC_INBOX":
      return <PhishingInbox config={config} />;
    case "IDOR_APP":
      return <IdorApp config={config} />;
    case "INJECTION_APP":
      return <InjectionApp config={config} />;
    case "RANSOMWARE_DESKTOP":
      return <RansomwareDesktop />;
    case "KILL_CHAIN_MAP":
      return <KillChainMap config={config} />;
    default:
      return (
        <div className="cipher-panel p-8 text-center text-muted-foreground text-sm">
          This simulation type ("{type}") doesn't have a renderer registered yet. Add one in
          components/simulations and wire it up in simulation-router.tsx.
        </div>
      );
  }
}
