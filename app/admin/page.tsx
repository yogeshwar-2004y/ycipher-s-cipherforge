import { BarChart3, Users, Compass, Trophy } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminOverviewPage() {
  const [userCount, missionCount, completions, topMissions] = await Promise.all([
    prisma.user.count(),
    prisma.mission.count(),
    prisma.userProgress.count({ where: { status: "COMPLETED" } }),
    prisma.userProgress.groupBy({
      by: ["missionId"],
      where: { status: "COMPLETED" },
      _count: { missionId: true },
      orderBy: { _count: { missionId: "desc" } },
      take: 5,
    }),
  ]);

  const missionTitles = await prisma.mission.findMany({
    where: { id: { in: topMissions.map((t) => t.missionId) } },
    select: { id: true, title: true },
  });
  const titleMap = new Map(missionTitles.map((m) => [m.id, m.title]));

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-display font-semibold">Admin overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Platform-wide stats at a glance.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total users" value={userCount} accent="violet" />
        <StatCard icon={Compass} label="Published missions" value={missionCount} accent="cyan" />
        <StatCard icon={Trophy} label="Total completions" value={completions} accent="amber" />
        <StatCard icon={BarChart3} label="Avg. completions/user" value={userCount ? (completions / userCount).toFixed(1) : "0"} accent="magenta" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Most completed missions</CardTitle>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-cipher-line">
          {topMissions.map((t) => (
            <div key={t.missionId} className="flex items-center justify-between px-6 py-3">
              <span className="text-sm">{titleMap.get(t.missionId) ?? t.missionId}</span>
              <span className="text-xs cipher-mono text-muted-foreground">{t._count.missionId} completions</span>
            </div>
          ))}
          {topMissions.length === 0 && (
            <p className="px-6 py-4 text-sm text-muted-foreground">No completions recorded yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
