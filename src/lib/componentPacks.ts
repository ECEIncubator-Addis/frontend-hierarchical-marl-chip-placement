// Component packs: realistic chip macro archetypes used to seed designs and
// to drive the visualization (color, pattern, label).

export type MacroKind =
  | "cpu"
  | "sram"
  | "cache"
  | "dsp"
  | "gpu"
  | "accel"
  | "pll"
  | "io"
  | "noc"
  | "reg";

export type ComponentSpec = {
  kind: MacroKind;
  label: string;        // short name shown on the macro
  full: string;         // full description (tooltip)
  /** size range in normalized die units [min, max] */
  size: [number, number];
  aspect?: [number, number]; // w/h aspect range
  color: string;        // oklch fill
  stroke: string;       // outline color
  pattern: "grid" | "stripes-h" | "stripes-v" | "dots" | "circle" | "ring" | "solid";
};

export const COMPONENT_PACKS: Record<MacroKind, ComponentSpec> = {
  cpu: {
    kind: "cpu",
    label: "CPU",
    full: "RISC-V core cluster",
    size: [0.11, 0.16],
    aspect: [0.9, 1.1],
    color: "oklch(0.55 0.18 270)",
    stroke: "oklch(0.85 0.16 270)",
    pattern: "grid",
  },
  gpu: {
    kind: "gpu",
    label: "GPU",
    full: "Graphics / vector tile",
    size: [0.13, 0.18],
    aspect: [1.2, 1.6],
    color: "oklch(0.5 0.2 320)",
    stroke: "oklch(0.85 0.18 320)",
    pattern: "grid",
  },
  sram: {
    kind: "sram",
    label: "SRAM",
    full: "SRAM bank",
    size: [0.06, 0.11],
    aspect: [1.4, 2.2],
    color: "oklch(0.45 0.14 220)",
    stroke: "oklch(0.78 0.15 220)",
    pattern: "stripes-h",
  },
  cache: {
    kind: "cache",
    label: "L2",
    full: "L2 cache slice",
    size: [0.08, 0.12],
    aspect: [1.0, 1.4],
    color: "oklch(0.5 0.13 200)",
    stroke: "oklch(0.8 0.14 200)",
    pattern: "stripes-v",
  },
  dsp: {
    kind: "dsp",
    label: "DSP",
    full: "Digital signal processor",
    size: [0.07, 0.1],
    aspect: [0.9, 1.2],
    color: "oklch(0.55 0.17 145)",
    stroke: "oklch(0.85 0.18 145)",
    pattern: "dots",
  },
  accel: {
    kind: "accel",
    label: "NPU",
    full: "Neural accelerator",
    size: [0.12, 0.17],
    aspect: [1.0, 1.3],
    color: "oklch(0.55 0.18 50)",
    stroke: "oklch(0.85 0.18 60)",
    pattern: "grid",
  },
  pll: {
    kind: "pll",
    label: "PLL",
    full: "Phase-locked loop",
    size: [0.04, 0.06],
    aspect: [1.0, 1.0],
    color: "oklch(0.6 0.18 30)",
    stroke: "oklch(0.85 0.18 30)",
    pattern: "circle",
  },
  io: {
    kind: "io",
    label: "IO",
    full: "I/O pad",
    size: [0.025, 0.04],
    aspect: [1.0, 1.0],
    color: "oklch(0.65 0.14 90)",
    stroke: "oklch(0.88 0.15 95)",
    pattern: "ring",
  },
  noc: {
    kind: "noc",
    label: "NoC",
    full: "Network-on-chip router",
    size: [0.035, 0.055],
    aspect: [1.0, 1.0],
    color: "oklch(0.55 0.15 170)",
    stroke: "oklch(0.85 0.16 170)",
    pattern: "dots",
  },
  reg: {
    kind: "reg",
    label: "REG",
    full: "Register file",
    size: [0.04, 0.07],
    aspect: [1.1, 1.5],
    color: "oklch(0.5 0.1 260)",
    stroke: "oklch(0.78 0.12 260)",
    pattern: "stripes-h",
  },
};

/** Recipe of macro mix for a design archetype. */
export type DesignRecipe = { kind: MacroKind; count: number }[];

export const DESIGN_RECIPES: Record<string, DesignRecipe> = {
  MemPool_tile: [
    { kind: "cpu", count: 4 },
    { kind: "sram", count: 16 },
    { kind: "cache", count: 4 },
    { kind: "noc", count: 6 },
    { kind: "reg", count: 8 },
    { kind: "pll", count: 1 },
    { kind: "io", count: 24 },
  ],
  "RISC-V_core": [
    { kind: "cpu", count: 2 },
    { kind: "sram", count: 6 },
    { kind: "cache", count: 2 },
    { kind: "dsp", count: 2 },
    { kind: "reg", count: 4 },
    { kind: "pll", count: 1 },
    { kind: "io", count: 16 },
  ],
  NoC_router: [
    { kind: "noc", count: 9 },
    { kind: "reg", count: 6 },
    { kind: "sram", count: 4 },
    { kind: "pll", count: 1 },
    { kind: "io", count: 8 },
  ],
  AI_accelerator: [
    { kind: "accel", count: 4 },
    { kind: "sram", count: 20 },
    { kind: "dsp", count: 6 },
    { kind: "noc", count: 8 },
    { kind: "pll", count: 2 },
    { kind: "io", count: 28 },
  ],
};
