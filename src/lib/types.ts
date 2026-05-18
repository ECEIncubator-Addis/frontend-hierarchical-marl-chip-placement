import type { MacroKind } from "./componentPacks";

export type Macro = {
  id: string;
  name: string;
  kind: MacroKind;
  x: number; // normalized 0..1
  y: number;
  w: number;
  h: number;
  area: number;
};



export type Edge = { source: string; target: string; weight?: number };

export type Placement = {
  label: "initial" | "optimized" | "gnn";
  macros: Macro[];
  hpwl: number;
  maxDensity: number;
  avgDensity: number;
};

export type Design = {
  id: string;
  name: string;
  uploadedAt: number;
  numMacros: number;
  totalArea: number;
  edges: Edge[];
  placements: Placement[];
  thumbnailSeed: number;
};

export type Job = {
  id: string;
  designId: string;
  algorithm: "PPO" | "A2C" | "DQN";
  useGNN: boolean;
  timesteps: number;
  status: "queued" | "running" | "completed" | "failed";
  progress: number;
  startedAt: number;
  completedAt?: number;
  metrics?: {
    reward: number;
    episodeLen: number;
    hpwlBefore: number;
    hpwlAfter: number;
    improvement: number;
  };
};
