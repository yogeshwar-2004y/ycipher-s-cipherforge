import { Trophy, Flame, Target, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { StatCard } from "@/components/dashboard/stat-card";
import { MissionCard } from "@/components/missions/mission-card";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { levelFromXp, xpForLevel } from "@/lib/utils";
import Link from "next/link";

export default async function DashboardPage() {
  const authUser = await requireUser();

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: authUser.id },
    include: {
      progress: { include: { mission: true }, orderBy: { completedAt: "desc" } },
      badges: { include: { badge: true }, orderBy: { earnedAt: "desc" }, take: 4 },
    },
  });

  const totalMissions = await prisma.mission.count({ where: { status: "PUBLISHED" } });
  const completed = user.progress.filter((p) => p.status === "COMPLETED");
  const inProgress = user.progress.filter((p) => p.status === "IN_PROGRESS");
  const overallPct = totalMissions ? Math.round((completed.length / totalMissions) * 100) : 0;

  const { level, currentLevelXp, nextLevelXp } = levelFromXp(user.xp);
  const levelPct = Math.round((currentLevelXp / nextLevelXp) * 100);

  const completedIds = new Set(user.progress.map((p) => p.missionId));
  const recommended = await prisma.mission.findMany({
    where: { status: "PUBLISHED", id: { notIn: [...completedIds] } },
    orderBy: { createdAt: "asc" },
    take: 3,
  });

  const recent = user.progress.slice(0, 4);

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-display font-semibold">Welcome back, {authUser.name?.split(" ")[0] ?? "operator"}</h1>
        <p className="text-muted-foreground text-sm mt-1">Here's where your training stands.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Target} label="Overall progress" value={`${overallPct}%`} accent="violet" />
        <StatCard icon={TrendingUp} label="Level" value={level} accent="cyan" />
        <StatCard icon={Flame} label="Current streak" value={`${user.currentStreak}d`} accent="amber" />
        <StatCard icon={Trophy} label="Badges earned" value={user.badges.length} accent="magenta" />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-medium">Level {level} progress</h2>
            <span className="text-xs cipher-mono text-muted-foreground">
              {currentLevelXp} / {nextLevelXp} XP to level {level + 1}
            </span>
          </div>
          <Progress value={levelPct} />
          <p className="text-xs text-muted-foreground mt-3">
            {totalMissions - completed.length} missions left to complete every published mission.
          </p>
        </Card>

        <Card className="p-6">
          <h2 className="font-display font-medium mb-3">Recent badges</h2>
          {user.badges.length === 0 ? (
            <p className="text-sm text-muted-foreground">Complete a mission to earn your first badge.</p>
          ) : (
            <ul className="space-y-2">
              {user.badges.map((ub) => (
                <li key={ub.id} className="flex items-center gap-2 text-sm">
                  <span className="h-7 w-7 rounded-full bg-cipher-amber/10 border border-cipher-amber/30 flex items-center justify-center text-cipher-amber text-xs">
                    ★
                  </span>
                  {ub.badge.title}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-medium">Recommended next</h2>
          <Link href="/missions" className="text-sm text-cipher-cyan hover:underline">
            View all missions
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {recommended.map((m) => (
            <MissionCard
              key={m.id}
              slug={m.slug}
              title={m.title}
              summary={m.summary}
              category={m.category}
              difficulty={m.difficulty}
              estimatedMinutes={m.estimatedMinutes}
              xpReward={m.xpReward}
            />
          ))}
        </div>
      </div>

      {recent.length > 0 && (
        <div>
          <h2 className="font-display font-medium mb-4">Recent activity</h2>
          <Card>
            <CardContent className="p-0 divide-y divide-cipher-line">
              {recent.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-6 py-4">
                  <div>
                    <p className="text-sm font-medium">{p.mission.title}</p>
                    <p className="text-xs text-muted-foreground">Best score: {p.bestScore}</p>
                  </div>
                  <span className="text-xs cipher-mono text-muted-foreground">{p.status.replace("_", " ")}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
