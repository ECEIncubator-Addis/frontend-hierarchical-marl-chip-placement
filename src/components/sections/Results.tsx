import { useStore } from "@/lib/store";
import { PlacementCanvas } from "@/components/PlacementCanvas";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, TrendingDown } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

export function Results() {
  const design = useStore((s) => s.designs.find((d) => d.id === s.selectedDesignId));
  const jobs = useStore((s) => s.jobs.filter((j) => j.designId === s.selectedDesignId));

  if (!design) {
    return <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">Select a design to see results.</div>;
  }

  const [init, opt, gnn] = design.placements;
  const improvement = (((init.hpwl - opt.hpwl) / init.hpwl) * 100).toFixed(2);

  const chartData = [
    { name: "Initial", HPWL: init.hpwl, density: init.maxDensity * 100 },
    { name: "Optimized", HPWL: opt.hpwl, density: opt.maxDensity * 100 },
    { name: "GNN", HPWL: gnn.hpwl, density: gnn.maxDensity * 100 },
  ];

  const trainCurve = Array.from({ length: 20 }, (_, i) => ({
    step: i * 500,
    reward: 2 + Math.log1p(i) * 2.4 + Math.sin(i / 2) * 0.4,
    hpwl: init.hpwl - (init.hpwl - opt.hpwl) * (1 - Math.exp(-i / 6)),
  }));

  const dl = (name: string) => toast.success(`Downloading ${name}`, { description: "Demo export — wire to your /api/export." });

  return (
    <div className="space-y-4">
      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="HPWL before" value={init.hpwl} />
        <Kpi label="HPWL after" value={opt.hpwl} accent />
        <Kpi label="Improvement" value={`↓ ${improvement}%`} accent icon={<TrendingDown className="h-4 w-4" />} />
        <Kpi label="Max density" value={opt.maxDensity} />
      </div>

      {/* Side-by-side */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {design.placements.map((p) => (
          <Card key={p.label} className="border-border bg-card/60 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{p.label}</div>
              <div className="font-mono text-xs text-foreground/80">HPWL {p.hpwl}</div>
            </div>
            <div className="h-56">
              <PlacementCanvas macros={p.macros} edges={design.edges} showEdges={false} />
            </div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card className="border-border bg-card/60 p-4">
          <div className="mb-2 text-sm font-medium">HPWL & density comparison</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Legend />
                <Bar dataKey="HPWL" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="density" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="border-border bg-card/60 p-4">
          <div className="mb-2 text-sm font-medium">Training curve (reward & HPWL)</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trainCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="step" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis yAxisId="l" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis yAxisId="r" orientation="right" stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Legend />
                <Line yAxisId="l" type="monotone" dataKey="reward" stroke="var(--color-neon)" strokeWidth={2} dot={false} />
                <Line yAxisId="r" type="monotone" dataKey="hpwl" stroke="var(--color-chart-1)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* History */}
      <Card className="border-border bg-card/60 p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-medium">Run history</div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => dl(`${design.name}.optimized.pt`)}>
              <Download className="mr-1 h-3 w-3" /> .pt
            </Button>
            <Button size="sm" variant="outline" onClick={() => dl(`${design.name}.metrics.json`)}>
              <Download className="mr-1 h-3 w-3" /> JSON
            </Button>
            <Button size="sm" variant="outline" onClick={() => dl(`${design.name}.report.pdf`)}>
              <Download className="mr-1 h-3 w-3" /> PDF
            </Button>
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Job</TableHead>
              <TableHead>Algo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Reward</TableHead>
              <TableHead className="text-right">HPWL ↓</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No runs yet.</TableCell></TableRow>
            )}
            {jobs.map((j) => (
              <TableRow key={j.id}>
                <TableCell className="font-mono text-xs">{j.id}</TableCell>
                <TableCell>{j.algorithm}{j.useGNN && " + GNN"}</TableCell>
                <TableCell className="capitalize">{j.status}</TableCell>
                <TableCell className="text-right font-mono">{j.metrics?.reward ?? "—"}</TableCell>
                <TableCell className="text-right font-mono text-neon">{j.metrics ? `${j.metrics.improvement}%` : "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function Kpi({ label, value, accent, icon }: { label: string; value: React.ReactNode; accent?: boolean; icon?: React.ReactNode }) {
  return (
    <Card className={`border-border p-4 ${accent ? "bg-gradient-to-br from-primary/15 to-accent/10" : "bg-card/60"}`}>
      <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
        {label} {icon}
      </div>
      <div className="mt-1 font-mono text-2xl">{value}</div>
    </Card>
  );
}
