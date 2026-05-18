import { useState } from "react";
import { useStore } from "@/lib/store";
import { PlacementCanvas } from "@/components/PlacementCanvas";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Rocket, BrainCircuit, BarChart3, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const TABS = [
  { id: "initial", label: "Initial" },
  { id: "optimized", label: "Optimized" },
  { id: "gnn", label: "GNN" },
] as const;

export function DesignViewer() {
  const design = useStore((s) => s.designs.find((d) => d.id === s.selectedDesignId));
  const setSection = useStore((s) => s.setSection);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("initial");
  const [heatmap, setHeatmap] = useState(false);
  const [edges, setEdges] = useState(true);
  const [overlay, setOverlay] = useState(false);

  if (!design) {
    return (
      <div className="grid place-items-center rounded-xl border border-dashed border-border bg-card/40 p-16 text-muted-foreground">
        Select or upload a design to view its placement.
      </div>
    );
  }
  const p = design.placements.find((pl) => pl.label === tab)!;
  const compare = overlay ? design.placements.find((pl) => pl.label === "initial")?.macros : undefined;

  return (
    <div className="grid h-[calc(100vh-7.5rem)] grid-cols-12 gap-4">
      {/* Canvas */}
      <div className="col-span-12 flex flex-col lg:col-span-9">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <div className="flex rounded-md border border-border bg-card p-0.5">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition ${
                  tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-4 text-xs">
            <label className="flex items-center gap-2"><Switch checked={edges} onCheckedChange={setEdges} /> edges</label>
            <label className="flex items-center gap-2"><Switch checked={heatmap} onCheckedChange={setHeatmap} /> heatmap</label>
            <label className="flex items-center gap-2"><Switch checked={overlay} onCheckedChange={setOverlay} /> overlay initial</label>
          </div>
        </div>
        <div className="flex-1">
          <PlacementCanvas
            macros={p.macros}
            edges={design.edges}
            compareMacros={compare}
            showHeatmap={heatmap}
            showEdges={edges}
          />
        </div>
      </div>

      {/* Sidebar */}
      <aside className="col-span-12 space-y-3 lg:col-span-3">
        <Card className="border-border bg-card/60 p-4">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Design</div>
          <div className="mt-1 font-mono text-lg">{design.name}</div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <Stat label="Macros" v={design.numMacros} />
            <Stat label="Edges" v={design.edges.length} />
            <Stat label="Total area" v={design.totalArea} />
            <Stat label="View" v={tab} />
          </div>
        </Card>

        <Card className="border-border bg-card/60 p-4">
          <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Metrics</div>
          <Metric label="HPWL" tip="Half-Perimeter Wirelength: lower is better." value={p.hpwl} />
          <Metric label="Max density" value={p.maxDensity} />
          <Metric label="Avg density" value={p.avgDensity} />
        </Card>

        <div className="space-y-2">
          <Button className="w-full" onClick={() => setSection("optimize")}>
            <Rocket className="mr-2 h-4 w-4" /> Submit for Optimization
          </Button>
          <Button variant="outline" className="w-full" onClick={() => setTab("gnn")}>
            <BrainCircuit className="mr-2 h-4 w-4" /> Run GNN Prediction
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => setSection("results")}>
            <BarChart3 className="mr-2 h-4 w-4" /> Benchmark
          </Button>
        </div>
      </aside>
    </div>
  );
}

function Stat({ label, v }: { label: string; v: React.ReactNode }) {
  return (
    <div className="rounded-md bg-muted/50 px-2 py-1.5">
      <div className="text-[10px] uppercase text-muted-foreground">{label}</div>
      <div className="font-mono">{v}</div>
    </div>
  );
}

function Metric({ label, value, tip }: { label: string; value: React.ReactNode; tip?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/50 py-1.5 last:border-0">
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        {label}
        {tip && (
          <TooltipProvider><Tooltip><TooltipTrigger asChild>
            <Info className="h-3 w-3 cursor-help" />
          </TooltipTrigger><TooltipContent>{tip}</TooltipContent></Tooltip></TooltipProvider>
        )}
      </div>
      <div className="font-mono text-sm">{value}</div>
    </div>
  );
}
