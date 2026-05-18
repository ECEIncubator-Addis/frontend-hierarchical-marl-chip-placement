import { create } from "zustand";
import type { Design, Job } from "./types";
import { demoDesigns } from "./mock";

export type Section = "dashboard" | "viewer" | "optimize" | "results" | "gallery";

type State = {
  section: Section;
  designs: Design[];
  selectedDesignId: string | null;
  jobs: Job[];
  setSection: (s: Section) => void;
  selectDesign: (id: string | null) => void;
  addDesign: (d: Design) => void;
  addJob: (j: Job) => void;
  updateJob: (id: string, patch: Partial<Job>) => void;
};

export const useStore = create<State>((set) => ({
  section: "dashboard",
  designs: demoDesigns,
  selectedDesignId: demoDesigns[0].id,
  jobs: [],
  setSection: (section) => set({ section }),
  selectDesign: (selectedDesignId) => set({ selectedDesignId }),
  addDesign: (d) => set((s) => ({ designs: [d, ...s.designs] })),
  addJob: (j) => set((s) => ({ jobs: [j, ...s.jobs] })),
  updateJob: (id, patch) =>
    set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)) })),
}));
