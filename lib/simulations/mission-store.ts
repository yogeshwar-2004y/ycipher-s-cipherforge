"use client";

import { create } from "zustand";

interface ActionLogEntry {
  timestamp: number;
  label: string;
  correct?: boolean;
}

interface MissionRunState {
  missionId: string | null;
  taskDone: Record<string, boolean>;
  hintsRevealed: string[];
  actionLog: ActionLogEntry[];
  startedAt: number | null;
  finished: boolean;
  score: number;

  start: (missionId: string) => void;
  completeTask: (taskId: string) => void;
  revealHint: (hintId: string) => void;
  logAction: (label: string, correct?: boolean) => void;
  finish: (score: number) => void;
  reset: () => void;
}

export const useMissionStore = create<MissionRunState>((set, get) => ({
  missionId: null,
  taskDone: {},
  hintsRevealed: [],
  actionLog: [],
  startedAt: null,
  finished: false,
  score: 0,

  start: (missionId) =>
    set({
      missionId,
      taskDone: {},
      hintsRevealed: [],
      actionLog: [],
      startedAt: Date.now(),
      finished: false,
      score: 0,
    }),

  completeTask: (taskId) => {
    if (get().taskDone[taskId]) return;
    set((s) => ({ taskDone: { ...s.taskDone, [taskId]: true } }));
  },

  revealHint: (hintId) => {
    if (get().hintsRevealed.includes(hintId)) return;
    set((s) => ({ hintsRevealed: [...s.hintsRevealed, hintId] }));
  },

  logAction: (label, correct) =>
    set((s) => ({
      actionLog: [...s.actionLog, { timestamp: Date.now(), label, correct }],
    })),

  finish: (score) => set({ finished: true, score }),

  reset: () =>
    set({
      missionId: null,
      taskDone: {},
      hintsRevealed: [],
      actionLog: [],
      startedAt: null,
      finished: false,
      score: 0,
    }),
}));
