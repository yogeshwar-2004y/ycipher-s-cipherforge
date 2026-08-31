"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard,
  Compass,
  Trophy,
  ShieldCheck,
  Flame,
  Settings,
  Users,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";

const studentLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/missions", label: "Missions", icon: Compass },
  { href: "/dashboard/badges", label: "Badges", icon: Trophy },
  { href: "/dashboard/certificates", label: "Certificates", icon: ShieldCheck },
];

const adminLinks = [
  { href: "/admin", label: "Overview", icon: BarChart3 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/missions", label: "Missions", icon: Compass },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-cipher-line bg-cipher-deep/60 backdrop-blur">
      <div className="flex items-center gap-2 px-6 h-16 border-b border-cipher-line">
        <Flame className="h-5 w-5 text-cipher-violet" />
        <span className="font-display font-semibold">CipherForge</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {studentLinks.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-cipher-violet/15 text-cipher-violet border border-cipher-violet/30"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}

        {isAdmin && (
          <>
            <div className="pt-4 pb-1.5 px-3 text-xs font-mono uppercase tracking-wider text-muted-foreground/60">
              Admin
            </div>
            {adminLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-cipher-cyan/15 text-cipher-cyan border border-cipher-cyan/30"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  )}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </>
        )}
      </nav>

      <div className="px-3 py-4 border-t border-cipher-line">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
