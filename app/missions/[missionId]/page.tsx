import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { MissionShell } from "@/components/missions/mission-shell";

export default async function MissionDetailPage({ params }: { params: { missionId: string } }) {
  await requireUser();

  const mission = await prisma.mission.findUnique({ where: { slug: params.missionId } });
  if (!mission || mission.status !== "PUBLISHED") notFound();

  const next = await prisma.mission.findFirst({
    where: { status: "PUBLISHED", createdAt: { gt: mission.createdAt } },
    orderBy: { createdAt: "asc" },
    select: { slug: true },
  });

  return (
    <MissionShell
      mission={{
        id: mission.id,
        title: mission.title,
        category: mission.category,
        difficulty: mission.difficulty,
        estimatedMinutes: mission.estimatedMinutes,
        xpReward: mission.xpReward,
        simulationType: mission.simulationType,
        simulationConfig: mission.simulationConfig as any,
        objectives: mission.objectives as string[],
        briefing: mission.briefing as any,
        tasks: mission.tasks as any,
        hints: mission.hints as any,
        debrief: mission.debrief as any,
      }}
      nextMissionSlug={next?.slug}
    />
  );
}
