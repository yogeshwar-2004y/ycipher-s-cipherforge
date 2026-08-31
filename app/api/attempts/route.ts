import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const attemptSchema = z.object({
  missionId: z.string(),
  score: z.number().min(0).max(100),
  maxScore: z.number().default(100),
  hintsUsed: z.number().default(0),
  timeSpentSec: z.number().default(0),
  passed: z.boolean(),
  actionLog: z.array(z.record(z.any())).optional(),
});

// Passing a mission awards its full xpReward, scaled down slightly per hint
// used, so hints stay a real trade-off without making them free.
function computeAwardedXp(baseXp: number, hintsUsed: number, passed: boolean) {
  if (!passed) return Math.round(baseXp * 0.1); // small consolation XP for trying
  const penalty = Math.min(hintsUsed * 0.08, 0.4);
  return Math.round(baseXp * (1 - penalty));
}

function isSameOrNextDay(last: Date | null, now: Date) {
  if (!last) return { continued: false, isNewDay: true };
  const lastDay = new Date(last.getFullYear(), last.getMonth(), last.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((today.getTime() - lastDay.getTime()) / 86_400_000);
  if (diffDays === 0) return { continued: true, isNewDay: false };
  if (diffDays === 1) return { continued: true, isNewDay: true };
  return { continued: false, isNewDay: true };
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = attemptSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: parsed.error.flatten() }, { status: 400 });
  }
  const { missionId, score, maxScore, hintsUsed, timeSpentSec, passed, actionLog } = parsed.data;

  const mission = await prisma.mission.findUnique({ where: { id: missionId } });
  if (!mission) return NextResponse.json({ error: "Mission not found" }, { status: 404 });

  const userId = session.user.id;
  const now = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const attempt = await tx.attempt.create({
      data: { userId, missionId, score, maxScore, hintsUsed, timeSpentSec, passed, actionLog },
    });

    const existingProgress = await tx.userProgress.findUnique({
      where: { userId_missionId: { userId, missionId } },
    });

    const bestScore = Math.max(existingProgress?.bestScore ?? 0, score);
    const newlyCompleted = passed && existingProgress?.status !== "COMPLETED";

    await tx.userProgress.upsert({
      where: { userId_missionId: { userId, missionId } },
      create: {
        userId,
        missionId,
        status: passed ? "COMPLETED" : "IN_PROGRESS",
        bestScore: score,
        attemptsCount: 1,
        hintsUsed,
        startedAt: now,
        completedAt: passed ? now : null,
      },
      update: {
        status: passed ? "COMPLETED" : "IN_PROGRESS",
        bestScore,
        attemptsCount: { increment: 1 },
        hintsUsed: { increment: hintsUsed },
        completedAt: passed ? now : existingProgress?.completedAt,
      },
    });

    let xpAwarded = 0;
    let newBadges: { id: string; title: string; icon: string }[] = [];

    if (newlyCompleted) {
      xpAwarded = computeAwardedXp(mission.xpReward, hintsUsed, true);

      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      const { continued, isNewDay } = isSameOrNextDay(user.lastActiveDate, now);
      const nextStreak = continued ? (isNewDay ? user.currentStreak + 1 : user.currentStreak || 1) : 1;

      await tx.user.update({
        where: { id: userId },
        data: {
          xp: { increment: xpAwarded },
          currentStreak: nextStreak,
          longestStreak: Math.max(user.longestStreak, nextStreak),
          lastActiveDate: now,
        },
      });

      // Mission-complete badge check
      const candidateBadges = await tx.badge.findMany({
        where: { criteriaType: "MISSION_COMPLETE", criteriaValue: missionId },
      });
      for (const badge of candidateBadges) {
        const already = await tx.userBadge.findUnique({
          where: { userId_badgeId: { userId, badgeId: badge.id } },
        });
        if (!already) {
          await tx.userBadge.create({ data: { userId, badgeId: badge.id } });
          newBadges.push({ id: badge.id, title: badge.title, icon: badge.icon });
        }
      }
    }

    return { attempt, xpAwarded, newBadges };
  });

  return NextResponse.json(result, { status: 201 });
}
