import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { MissionCard } from "@/components/missions/mission-card";

export default async function MissionsPage() {
  const user = await requireUser();

  const [missions, progress] = await Promise.all([
    prisma.mission.findMany({ where: { status: "PUBLISHED" }, orderBy: { createdAt: "asc" } }),
    prisma.userProgress.findMany({ where: { userId: user.id } }),
  ]);

  const progressByMission = new Map(progress.map((p) => [p.missionId, p.status]));
  const categories = Array.from(new Set(missions.map((m) => m.category)));

  return (
    <div className="space-y-10 max-w-6xl">
      <div>
        <h1 className="text-2xl font-display font-semibold">All missions</h1>
        <p className="text-muted-foreground text-sm mt-1">{missions.length} sandboxed simulations. Pick your next fight.</p>
      </div>

      {categories.map((category) => (
        <div key={category}>
          <h2 className="font-display font-medium mb-4 text-sm uppercase tracking-wider text-cipher-cyan">
            {category}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {missions
              .filter((m) => m.category === category)
              .map((m) => (
                <MissionCard
                  key={m.id}
                  slug={m.slug}
                  title={m.title}
                  summary={m.summary}
                  category={m.category}
                  difficulty={m.difficulty}
                  estimatedMinutes={m.estimatedMinutes}
                  xpReward={m.xpReward}
                  status={(progressByMission.get(m.id) as any) ?? "NOT_STARTED"}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
