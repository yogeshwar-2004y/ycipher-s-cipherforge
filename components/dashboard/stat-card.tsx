import { type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  accent = "violet",
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  accent?: "violet" | "cyan" | "amber" | "magenta";
}) {
  const accentClasses: Record<string, string> = {
    violet: "text-cipher-violet bg-cipher-violet/10 border-cipher-violet/30",
    cyan: "text-cipher-cyan bg-cipher-cyan/10 border-cipher-cyan/30",
    amber: "text-cipher-amber bg-cipher-amber/10 border-cipher-amber/30",
    magenta: "text-cipher-magenta bg-cipher-magenta/10 border-cipher-magenta/30",
  };

  return (
    <Card className="p-5 flex items-center gap-4">
      <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center border", accentClasses[accent])}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-display font-semibold">{value}</p>
      </div>
    </Card>
  );
}
