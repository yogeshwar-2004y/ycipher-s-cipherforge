import { requireAdmin, getUserStats } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const stats = await getUserStats(user.id);

  return (
    <AppShell xp={stats.xp} level={stats.level} streak={stats.currentStreak}>
      {children}
    </AppShell>
  );
}
