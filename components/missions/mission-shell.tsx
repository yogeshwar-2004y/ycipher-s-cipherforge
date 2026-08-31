"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TaskChecklist } from "@/components/missions/task-checklist";
import { HintsPanel } from "@/components/missions/hints-panel";
import { SimulationRouter } from "@/components/missions/simulation-router";
import { Debrief } from "@/components/missions/debrief";
import { useMissionStore } from "@/lib/simulations/mission-store";
import { difficultyColor, formatDuration } from "@/lib/utils";
import { Clock, Zap, Target, Radio } from "lucide-react";
import { toast } from "sonner";
import type { MissionBriefing, MissionDebrief, MissionHint, MissionTask } from "@/types/mission";

interface Props {
  mission: {
    id: string;
    title: string;
    category: string;
    difficulty: string;
    estimatedMinutes: number;
    xpReward: number;
    simulationType: string;
    simulationConfig: any;
    objectives: string[];
    briefing: MissionBriefing;
    tasks: MissionTask[];
    hints: MissionHint[];
    debrief: MissionDebrief;
  };
  nextMissionSlug?: string;
}

type View = "brief" | "simulation" | "debrief";

export function MissionShell({ mission, nextMissionSlug }: Props) {
  const [view, setView] = useState<View>("brief");
  const [result, setResult] = useState<{ score: number; passed: boolean; xpAwarded: number; newBadges: any[] } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const start = useMissionStore((s) => s.start);
  const taskDone = useMissionStore((s) => s.taskDone);
  const hintsRevealed = useMissionStore((s) => s.hintsRevealed);
  const actionLog = useMissionStore((s) => s.actionLog);
  const startedAt = useMissionStore((s) => s.startedAt);
  const reset = useMissionStore((s) => s.reset);

  useEffect(() => {
    start(mission.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mission.id]);

  const doneCount = mission.tasks.filter((t) => taskDone[t.id]).length;
  const progressPct = mission.tasks.length ? Math.round((doneCount / mission.tasks.length) * 100) : 0;

  async function submit() {
    setSubmitting(true);
    const score = progressPct;
    const passed = score >= 70;
    const hintPenalty = mission.hints
      .filter((h) => hintsRevealed.includes(h.id))
      .reduce((sum, h) => sum + h.cost, 0);
    const timeSpentSec = startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0;

    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          missionId: mission.id,
          score,
          maxScore: 100,
          hintsUsed: hintsRevealed.length,
          timeSpentSec,
          passed,
          actionLog,
        }),
      });

      if (!res.ok) throw new Error("Failed to submit attempt");
      const data = await res.json();

      setResult({ score, passed, xpAwarded: data.xpAwarded, newBadges: data.newBadges });
      setView("debrief");
      reset();
    } catch (err) {
      console.error(err);
      toast.error("Couldn't save your attempt — check your connection and try again.");
    } finally {
      setSubmitting(false);
      void hintPenalty; // penalty is applied server-side via computeAwardedXp
    }
  }

  if (view === "debrief" && result) {
    return (
      <Debrief
        debrief={mission.debrief}
        score={result.score}
        passed={result.passed}
        xpAwarded={result.xpAwarded}
        newBadges={result.newBadges}
        nextMissionSlug={nextMissionSlug}
      />
    );
  }

  if (view === "brief") {
    return (
      <Card className="max-w-3xl mx-auto p-8">
        <div className="flex items-center gap-2 flex-wrap mb-4">
          <Badge variant="outline" className={difficultyColor(mission.difficulty)}>
            {mission.difficulty}
          </Badge>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" /> {formatDuration(mission.estimatedMinutes)}
          </span>
          <span className="flex items-center gap-1 text-xs text-cipher-amber">
            <Zap className="h-3 w-3" /> {mission.xpReward} XP
          </span>
        </div>
        <h1 className="text-2xl font-display font-semibold mb-1">{mission.title}</h1>
        <p className="text-sm text-cipher-cyan mb-6">{mission.briefing.scenario}</p>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line mb-8">
          {mission.briefing.narrative}
        </p>

        <div className="mb-8">
          <h2 className="text-sm font-display font-medium mb-3 flex items-center gap-2">
            <Target className="h-4 w-4 text-cipher-violet" /> Learning objectives
          </h2>
          <ul className="space-y-1.5 text-sm text-muted-foreground list-disc list-inside">
            {mission.objectives.map((o, i) => (
              <li key={i}>{o}</li>
            ))}
          </ul>
        </div>

        <Button size="lg" onClick={() => setView("simulation")} className="w-full">
          <Radio className="h-4 w-4" /> Launch simulation
        </Button>
      </Card>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_300px] gap-6 max-w-6xl mx-auto">
      <div className="space-y-4 min-w-0">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-display font-semibold">{mission.title}</h1>
          <Button onClick={submit} disabled={submitting || doneCount === 0}>
            {submitting ? "Submitting…" : "Submit mission"}
          </Button>
        </div>
        <SimulationRouter type={mission.simulationType} config={mission.simulationConfig} />
      </div>
      <div className="space-y-4">
        <TaskChecklist tasks={mission.tasks} />
        <HintsPanel hints={mission.hints} />
      </div>
    </div>
  );
}
