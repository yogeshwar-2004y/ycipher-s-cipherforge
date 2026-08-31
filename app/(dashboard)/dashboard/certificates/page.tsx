import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { Card } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

export default async function CertificatesPage() {
  const user = await requireUser();
  const certificates = await prisma.certificate.findMany({
    where: { userId: user.id },
    include: { path: true },
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-display font-semibold">Certificates</h1>
        <p className="text-muted-foreground text-sm mt-1">Awarded automatically when you finish every mission in a path.</p>
      </div>
      {certificates.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Complete every mission in a learning path to earn your first certificate.
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {certificates.map((c) => (
            <Card key={c.id} className="p-6 flex items-center gap-4">
              <ShieldCheck className="h-8 w-8 text-cipher-violet" />
              <div>
                <p className="font-display font-medium">{c.path.title}</p>
                <p className="text-xs text-muted-foreground cipher-mono">Serial {c.serialNumber}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
