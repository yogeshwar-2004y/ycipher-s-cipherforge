import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default async function SettingsPage() {
  const authUser = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: authUser.id } });

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-display font-semibold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Your profile details.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input defaultValue={user.name ?? ""} disabled />
          </div>
          <div>
            <Label>Email</Label>
            <Input defaultValue={user.email ?? ""} disabled />
          </div>
          <div>
            <Label>Skill level</Label>
            <Input defaultValue={user.skillLevel} disabled />
          </div>
          <p className="text-xs text-muted-foreground">
            Editable profile settings are a straightforward next addition — wire this form up to a
            server action calling prisma.user.update().
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
