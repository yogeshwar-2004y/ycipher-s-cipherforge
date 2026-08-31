import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export function AppShell({
  children,
  xp,
  level,
  streak,
}: {
  children: React.ReactNode;
  xp: number;
  level: number;
  streak: number;
}) {
  return (
    <div className="min-h-screen flex bg-cipher-void">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar xp={xp} level={level} streak={streak} />
        <main className="flex-1 p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
