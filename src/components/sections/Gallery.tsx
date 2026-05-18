import { useStore } from "@/lib/store";
import { PlacementCanvas } from "@/components/PlacementCanvas";
import { MiniThumb } from "@/components/MiniThumb";
import { Card } from "@/components/ui/card";

export function Gallery() {
  const designs = useStore((s) => s.designs);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Visualizations gallery</h2>
        <p className="text-xs text-muted-foreground">Rendered placements from all designs (initial → optimized → GNN).</p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {designs.map((d) => (
          <Card key={d.id} className="border-border bg-card/60 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="font-mono text-sm">{d.name}</div>
              <div className="text-xs text-muted-foreground">{d.numMacros} macros</div>
            </div>
            <div className="h-64">
              <PlacementCanvas macros={d.placements[1].macros} edges={d.edges} showEdges />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {d.placements.map((p) => (
                <div key={p.label} className="rounded-md border border-border p-1">
                  <div className="aspect-square">
                    <MiniThumb design={{ ...d, placements: [p, p, p] as any }} />
                  </div>
                  <div className="mt-1 text-center text-[10px] uppercase tracking-wider text-muted-foreground">
                    {p.label}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
