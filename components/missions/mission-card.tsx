import Link from "next/link";
import { Clock, Zap, CheckCircle2, PlayCircle, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, difficultyColor, formatDuration } from "@/lib/utils";

type Status = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export function MissionCard({
  slug,
  title,
  summary,
  category,
  difficulty,
  estimatedMinutes,
  xpReward,
  status = "NOT_STARTED",
  locked = false,
}: {
  slug: string;
  title: string;
  summary: string;
  category: string;
  difficulty: string;
  estimatedMinutes: number;
  xpReward: number;
  status?: Status;
  locked?: boolean;
}) {
  const content = (
    <Card
      className={cn(
        "p-5 h-full flex flex-col transition-all",
        locked
          ? "opacity-50 cursor-not-allowed"
          : "hover:border-cipher-violet/50 hover:-translate-y-0.5"
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="text-xs font-mono uppercase tracking-wider text-cipher-cyan">{category}</span>
        {status === "COMPLETED" && <CheckCircle2 className="h-4 w-4 text-cipher-success shrink-0" />}
        {status === "IN_PROGRESS" && <PlayCircle className="h-4 w-4 text-cipher-amber shrink-0" />}
        {locked && <Lock className="h-4 w-4 text-muted-foreground shrink-0" />}
      </div>
      <h3 className="font-display font-medium text-base mb-1.5">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed flex-1">{summary}</p>
      <div className="flex items-center gap-2 mt-4 flex-wrap">
        <Badge variant="outline" className={difficultyColor(difficulty)}>
          {difficulty}
        </Badge>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" /> {formatDuration(estimatedMinutes)}
        </span>
        <span className="flex items-center gap-1 text-xs text-cipher-amber">
          <Zap className="h-3 w-3" /> {xpReward} XP
        </span>
      </div>
    </Card>
  );

  if (locked) return content;
  return <Link href={`/missions/${slug}`}>{content}</Link>;
}
