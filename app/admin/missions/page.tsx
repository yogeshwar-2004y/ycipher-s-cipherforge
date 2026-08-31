import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { difficultyColor } from "@/lib/utils";

export default async function AdminMissionsPage() {
  const missions = await prisma.mission.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { progress: true, attempts: true } } },
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-semibold">Missions</h1>
          <p className="text-muted-foreground text-sm mt-1">{missions.length} missions in the catalog.</p>
        </div>
        <p className="text-xs text-muted-foreground max-w-xs text-right">
          New missions are added via the seed script or a future content-editing UI — see README.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cipher-line text-left text-xs text-muted-foreground uppercase tracking-wider">
                <th className="px-6 py-3 font-medium">Title</th>
                <th className="px-6 py-3 font-medium">Category</th>
                <th className="px-6 py-3 font-medium">Difficulty</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Attempts</th>
                <th className="px-6 py-3 font-medium">Completions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cipher-line">
              {missions.map((m) => (
                <tr key={m.id}>
                  <td className="px-6 py-3">
                    <Link href={`/missions/${m.slug}`} className="hover:text-cipher-cyan">
                      {m.title}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">{m.category}</td>
                  <td className="px-6 py-3">
                    <Badge variant="outline" className={difficultyColor(m.difficulty)}>
                      {m.difficulty}
                    </Badge>
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">{m.status}</td>
                  <td className="px-6 py-3">{m._count.attempts}</td>
                  <td className="px-6 py-3">{m._count.progress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
