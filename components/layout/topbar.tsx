"use client";

import { useSession, signOut } from "next-auth/react";
import { Flame, LogOut, Zap } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function Topbar({ xp, level, streak }: { xp: number; level: number; streak: number }) {
  const { data: session } = useSession();
  const initials = session?.user?.name?.slice(0, 2).toUpperCase() ?? "CF";

  return (
    <header className="h-16 border-b border-cipher-line flex items-center justify-between px-6 bg-cipher-deep/60 backdrop-blur sticky top-0 z-30">
      <div className="flex items-center gap-2 md:hidden">
        <Flame className="h-5 w-5 text-cipher-violet" />
        <span className="font-display font-semibold">CipherForge</span>
      </div>

      <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
        <Zap className="h-4 w-4 text-cipher-amber" />
        <span className="cipher-mono">
          Level {level} · {xp.toLocaleString()} XP
        </span>
      </div>

      <div className="flex items-center gap-4">
        {streak > 0 && (
          <Badge variant="warning" className="cipher-mono">
            🔥 {streak}-day streak
          </Badge>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger className="outline-none">
            <Avatar>
              <AvatarImage src={session?.user?.image ?? undefined} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <div className="px-2 py-1.5 text-sm">
              <p className="font-medium">{session?.user?.name}</p>
              <p className="text-xs text-muted-foreground">{session?.user?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })}>
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
