import { prisma } from "@/lib/db/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { progress: true, badges: true } } },
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-display font-semibold">Users</h1>
        <p className="text-muted-foreground text-sm mt-1">{users.length} registered accounts.</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cipher-line text-left text-xs text-muted-foreground uppercase tracking-wider">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Role</th>
                <th className="px-6 py-3 font-medium">XP</th>
                <th className="px-6 py-3 font-medium">Missions</th>
                <th className="px-6 py-3 font-medium">Badges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cipher-line">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-6 py-3">{u.name ?? "—"}</td>
                  <td className="px-6 py-3 text-muted-foreground">{u.email}</td>
                  <td className="px-6 py-3">
                    <Badge variant={u.role === "ADMIN" ? "cyan" : "outline"}>{u.role}</Badge>
                  </td>
                  <td className="px-6 py-3 cipher-mono">{u.xp}</td>
                  <td className="px-6 py-3">{u._count.progress}</td>
                  <td className="px-6 py-3">{u._count.badges}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
