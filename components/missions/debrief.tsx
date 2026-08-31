"use client";

import { CheckCircle2, XCircle, Zap, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { MissionDebrief } from "@/types/mission";

export function Debrief({
  debrief,
  passed,
  score,
  xpAwarded,
  newBadges,
  nextMissionSlug,
}: {
  debrief: MissionDebrief;
  passed: boolean;
  score: number;
  xpAwarded: number;
  newBadges: { id: string; title: string }[];
  nextMissionSlug?: string;
}) {
  return (
    <Card className="p-8 max-w-2xl mx-auto text-center">
      {passed ? (
        <CheckCircle2 className="h-12 w-12 text-cipher-success mx-auto mb-4" />
      ) : (
        <XCircle className="h-12 w-12 text-cipher-danger mx-auto mb-4" />
      )}
      <h2 className="text-2xl font-display font-semibold mb-1">
        {passed ? "Mission complete" : "Mission incomplete"}
      </h2>
      <p className="text-muted-foreground text-sm mb-6">Score: {score}/100</p>

      {passed && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-cipher-amber/10 border border-cipher-amber/30 px-4 py-1.5 text-sm text-cipher-amber mb-6">
          <Zap className="h-4 w-4" /> +{xpAwarded} XP earned
        </div>
      )}

      {newBadges.length > 0 && (
        <div className="mb-6 space-y-1">
          {newBadges.map((b) => (
            <p key={b.id} className="text-sm text-cipher-violet">
              🏅 New badge unlocked: <strong>{b.title}</strong>
            </p>
          ))}
        </div>
      )}

      <div className="text-left space-y-4 mt-6">
        <div className="flex items-start gap-2">
          <BookOpen className="h-4 w-4 text-cipher-cyan mt-1 shrink-0" />
          <p className="text-sm text-muted-foreground leading-relaxed">{debrief.summary}</p>
        </div>
        <div>
          <h3 className="text-sm font-display font-medium mb-2">Key takeaways</h3>
          <ul className="space-y-1.5 list-disc list-inside text-sm text-muted-foreground">
            {debrief.keyTakeaways.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 mt-8">
        <Button asChild variant="outline">
          <Link href="/missions">Back to missions</Link>
        </Button>
        {nextMissionSlug && (
          <Button asChild>
            <Link href={`/missions/${nextMissionSlug}`}>Next mission</Link>
          </Button>
        )}
      </div>
    </Card>
  );
}
