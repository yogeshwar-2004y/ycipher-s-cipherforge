import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { Card } from "@/components/ui/card";

export default async function BadgesPage() {
  const user = await requireUser();
  const [earned, allBadges] = await Promise.all([
    prisma.userBadge.findMany({ where: { userId: user.id }, include: { badge: true } }),
    prisma.badge.findMany(),
  ]);
  const earnedIds = new Set(earned.map((e) => e.badgeId));

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-display font-semibold">Badges</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {earned.length} of {allBadges.length} unlocked.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {allBadges.map((b) => {
          const unlocked = earnedIds.has(b.id);
          return (
            <Card key={b.id} className={`p-5 text-center ${!unlocked && "opacity-40"}`}>
              <div className="h-12 w-12 mx-auto rounded-full bg-cipher-amber/10 border border-cipher-amber/30 flex items-center justify-center text-cipher-amber mb-3">
                ★
              </div>
              <p className="font-display font-medium text-sm">{b.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{b.description}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
