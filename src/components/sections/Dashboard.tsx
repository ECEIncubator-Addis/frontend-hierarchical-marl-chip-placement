import { useStore } from "@/lib/store";
import { UploadZone } from "@/components/UploadZone";
import { MiniThumb } from "@/components/MiniThumb";
import { Card } from "@/components/ui/card";
import { Sparkles, TrendingDown, Cpu, Activity } from "lucide-react";

export function Dashboard() {
  const designs = useStore((s) => s.designs);
  const selectDesign = useStore((s) => s.selectDesign);
  const setSection = useStore((s) => s.setSection);

  const avgImprovement =
    designs.reduce((acc, d) => {
      const init = d.placements[0].hpwl;
      const opt = d.placements[1].hpwl;
      return acc + ((init - opt) / init) * 100;
    }, 0) / Math.max(1, designs.length);

  const stats = [
    { label: "Designs", value: designs.length, icon: Cpu },
    { label: "Optimized", value: designs.length, icon: Sparkles },
    { label: "Avg HPWL ↓", value: `${avgImprovement.toFixed(1)}%`, icon: TrendingDown },
    { label: "Total macros", value: designs.reduce((a, d) => a + d.numMacros, 0), icon: Activity },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-8">
        <div className="pointer-events-none absolute inset-0" style={{ background: "var(--gradient-glow)" }} />
        <div className="relative">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
            <Sparkles className="h-3 w-3" /> Hierarchical MARL × GNN
          </div>
          <h1 className="max-w-3xl text-3xl font-semibold leading-tight md:text-4xl">
            <span className="text-gradient">Chip Placement Optimizer</span> for modern silicon
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Upload graph netlists, visualize macro placements, dispatch PPO/A2C/DQN agents with
            optional GNN encoders, and benchmark HPWL & density improvements — all from one
            workspace.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="border-border bg-card/60 p-4">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
              <s.icon className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-1 text-2xl font-semibold font-mono">{s.value}</div>
          </Card>
        ))}
      </div>

      <UploadZone />

      {/* Recent */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent designs</h2>
          <span className="text-xs text-muted-foreground">{designs.length} total</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {designs.map((d) => {
            const init = d.placements[0].hpwl;
            const opt = d.placements[1].hpwl;
            const imp = (((init - opt) / init) * 100).toFixed(1);
            return (
              <button
                key={d.id}
                onClick={() => { selectDesign(d.id); setSection("viewer"); }}
                className="group overflow-hidden rounded-xl border border-border bg-card/60 text-left transition hover:border-primary/60 hover:bg-card"
              >
                <div className="aspect-square overflow-hidden border-b border-border p-2">
                  <MiniThumb design={d} />
                </div>
                <div className="p-3">
                  <div className="truncate font-medium">{d.name}</div>
                  <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-mono">{d.numMacros} macros</span>
                    <span className="rounded-full bg-neon/15 px-2 py-0.5 font-mono text-neon">
                      ↓ {imp}%
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
