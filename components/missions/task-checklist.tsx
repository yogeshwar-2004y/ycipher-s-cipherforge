"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { useMissionStore } from "@/lib/simulations/mission-store";
import { cn } from "@/lib/utils";
import type { MissionTask } from "@/types/mission";

export function TaskChecklist({ tasks }: { tasks: MissionTask[] }) {
  const taskDone = useMissionStore((s) => s.taskDone);
  const done = tasks.filter((t) => taskDone[t.id]).length;

  return (
    <div className="cipher-panel p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-display font-medium">Objectives</h3>
        <span className="text-xs cipher-mono text-muted-foreground">
          {done}/{tasks.length}
        </span>
      </div>
      <ul className="space-y-2">
        {tasks.map((task) => {
          const isDone = !!taskDone[task.id];
          return (
            <li key={task.id} className="flex items-start gap-2 text-sm">
              {isDone ? (
                <CheckCircle2 className="h-4 w-4 text-cipher-success mt-0.5 shrink-0" />
              ) : (
                <Circle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              )}
              <span className={cn(isDone && "text-muted-foreground line-through")}>{task.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
