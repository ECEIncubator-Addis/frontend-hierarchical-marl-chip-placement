import type { Design, Macro, Edge, Placement } from "./types";
import { COMPONENT_PACKS, DESIGN_RECIPES, type DesignRecipe, type MacroKind } from "./componentPacks";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function hpwl(macros: Macro[], edges: Edge[]) {
  const idx = new Map(macros.map((m) => [m.id, m]));
  let total = 0;
  for (const e of edges) {
    const a = idx.get(e.source);
    const b = idx.get(e.target);
    if (!a || !b) continue;
    total += Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }
  return Math.round(total * 10000) / 100;
}

function density(macros: Macro[]) {
  const grid = Array.from({ length: 10 }, () => Array(10).fill(0));
  for (const m of macros) {
    const gx = Math.min(9, Math.floor(m.x * 10));
    const gy = Math.min(9, Math.floor(m.y * 10));
    grid[gy][gx] += m.area;
  }
  const flat = grid.flat();
  const max = Math.max(...flat);
  const avg = flat.reduce((a, b) => a + b, 0) / flat.length;
  return { max: +max.toFixed(3), avg: +avg.toFixed(3) };
}

function placeFromRecipe(recipe: DesignRecipe, r: () => number): Macro[] {
  const macros: Macro[] = [];
  let i = 0;
  for (const { kind, count } of recipe) {
    const spec = COMPONENT_PACKS[kind];
    for (let k = 0; k < count; k++) {
      const base = spec.size[0] + r() * (spec.size[1] - spec.size[0]);
      const ar = spec.aspect ? spec.aspect[0] + r() * (spec.aspect[1] - spec.aspect[0]) : 1;
      const w = Math.min(0.25, base * Math.sqrt(ar));
      const h = Math.min(0.25, base / Math.sqrt(ar));
      // IO pads hug the perimeter
      let x: number, y: number;
      if (kind === "io") {
        const side = Math.floor(r() * 4);
        const t = r();
        const m = 0.005;
        if (side === 0) { x = t * (1 - w); y = m; }
        else if (side === 1) { x = 1 - w - m; y = t * (1 - h); }
        else if (side === 2) { x = t * (1 - w); y = 1 - h - m; }
        else { x = m; y = t * (1 - h); }
      } else {
        x = 0.05 + r() * (0.9 - w);
        y = 0.05 + r() * (0.9 - h);
      }
      macros.push({
        id: `m${i}`,
        name: `${spec.label.toLowerCase()}_${k.toString().padStart(2, "0")}`,
        kind,
        x, y, w, h,
        area: +(w * h).toFixed(4),
      });
      i++;
    }
  }
  return macros;
}

export function generateDesign(name: string, seed: number, recipe?: DesignRecipe): Design {
  const r = rng(seed);
  const chosen = recipe ?? DESIGN_RECIPES[name] ?? DESIGN_RECIPES.MemPool_tile;
  const macros = placeFromRecipe(chosen, r);
  const numMacros = macros.length;

  // edges — prefer same-kind clusters + a few cross-kind links
  const edges: Edge[] = [];
  const byKind = new Map<MacroKind, Macro[]>();
  macros.forEach((m) => {
    if (!byKind.has(m.kind)) byKind.set(m.kind, []);
    byKind.get(m.kind)!.push(m);
  });
  macros.forEach((m, i) => {
    const peers = byKind.get(m.kind)!;
    const intra = 1 + Math.floor(r() * 3);
    for (let j = 0; j < intra; j++) {
      const t = peers[Math.floor(r() * peers.length)];
      if (t.id !== m.id) edges.push({ source: m.id, target: t.id, weight: +r().toFixed(2) });
    }
    // cross-kind hop
    if (r() < 0.4) {
      const t = macros[Math.floor(r() * numMacros)];
      if (t.id !== m.id) edges.push({ source: m.id, target: t.id, weight: +(r() * 0.5).toFixed(2) });
    }
    void i;
  });

  // optimized: pull connected nodes toward centroids (but keep IO on perimeter)
  const adj = new Map<string, string[]>();
  edges.forEach((e) => {
    if (!adj.has(e.source)) adj.set(e.source, []);
    adj.get(e.source)!.push(e.target);
  });
  const optMacros: Macro[] = macros.map((m) => {
    if (m.kind === "io") return { ...m };
    const neigh = adj.get(m.id) ?? [];
    if (!neigh.length) return { ...m };
    const ns = neigh.map((id) => macros.find((mm) => mm.id === id)!).filter(Boolean);
    const cx = ns.reduce((a, n) => a + n.x, 0) / ns.length;
    const cy = ns.reduce((a, n) => a + n.y, 0) / ns.length;
    return { ...m, x: m.x * 0.25 + cx * 0.75, y: m.y * 0.25 + cy * 0.75 };
  });
  const gnnMacros: Macro[] = optMacros.map((m) => ({
    ...m,
    x: m.kind === "io" ? m.x : Math.min(0.95, Math.max(0, m.x + (r() - 0.5) * 0.04)),
    y: m.kind === "io" ? m.y : Math.min(0.95, Math.max(0, m.y + (r() - 0.5) * 0.04)),
  }));

  const mk = (label: Placement["label"], ms: Macro[]): Placement => {
    const d = density(ms);
    return { label, macros: ms, hpwl: hpwl(ms, edges), maxDensity: d.max, avgDensity: d.avg };
  };

  return {
    id: `d_${seed.toString(36)}`,
    name,
    uploadedAt: Date.now() - Math.floor(r() * 1000 * 60 * 60 * 24 * 5),
    numMacros,
    totalArea: +macros.reduce((a, m) => a + m.area, 0).toFixed(3),
    edges,
    placements: [mk("initial", macros), mk("optimized", optMacros), mk("gnn", gnnMacros)],
    thumbnailSeed: seed,
  };
}

export const demoDesigns: Design[] = [
  generateDesign("MemPool_tile", 42),
  generateDesign("RISC-V_core", 1337),
  generateDesign("NoC_router", 7),
  generateDesign("AI_accelerator", 2024),
];
