import Link from "next/link";
import { Flame } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-cipher-void flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-fade opacity-30 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full bg-cipher-violet/15 blur-[120px] pointer-events-none" />
      <div className="relative z-10 w-full max-w-sm">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <Flame className="h-6 w-6 text-cipher-violet" />
          <span className="font-display text-lg font-semibold">CipherForge</span>
        </Link>
        {children}
      </div>
    </main>
  );
}
