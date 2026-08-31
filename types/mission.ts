// Shapes stored inside Mission.* Json columns. Kept centralized so both the
// seed script and admin editor agree on structure.

export interface MissionObjective {
  text: string;
}

export interface MissionBriefing {
  narrative: string; // shown as the "incoming message" / scenario framing
  scenario: string; // one-line context shown on the mission card
}

export interface MissionTask {
  id: string;
  label: string;
  hint?: string;
}

export interface MissionHint {
  id: string;
  cost: number; // XP deducted from final score when revealed
  text: string;
}

export interface MissionDebrief {
  summary: string;
  keyTakeaways: string[];
  references?: string[];
}

// Discriminated by Mission.simulationType — each simulation component reads
// its own shape out of Mission.simulationConfig.
export type SimulationConfig = Record<string, unknown>;
