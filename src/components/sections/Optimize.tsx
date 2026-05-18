import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Rocket, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import type { Job } from "@/lib/types";

export function Optimize() {
  const designs = useStore((s) => s.designs);
  const jobs = useStore((s) => s.jobs);
  const selectedId = useStore((s) => s.selectedDesignId);
  const addJob = useStore((s) => s.addJob);
  const updateJob = useStore((s) => s.updateJob);

  const [algo, setAlgo] = useState<Job["algorithm"]>("PPO");
  const [useGNN, setUseGNN] = useState(true);
  const [timesteps, setTimesteps] = useState(10000);
  const [hidden, setHidden] = useState(128);
  const [layers, setLayers] = useState(3);
  const [dropout, setDropout] = useState(0.1);

  const submit = () => {
    if (!selectedId) return toast.error("Select a design first");
    const id = `job_${Date.now().toString(36)}`;
    addJob({
      id, designId: selectedId, algorithm: algo, useGNN, timesteps,
      status: "running", progress: 0, startedAt: Date.now(),
    });
    toast.success("Job submitted", { description: `${algo} · ${timesteps.toLocaleString()} timesteps` });

    let p = 0;
    const t = setInterval(() => {
      p += 4 + Math.random() * 6;
      if (p >= 100) {
        clearInterval(t);
        const d = designs.find((x) => x.id === selectedId)!;
        const before = d.placements[0].hpwl;
        const after = d.placements[1].hpwl;
        updateJob(id, {
          status: "completed", progress: 100, completedAt: Date.now(),
          metrics: {
            reward: +(Math.random() * 6 + 7).toFixed(2),
            episodeLen: 512,
            hpwlBefore: before, hpwlAfter: after,
            improvement: +(((before - after) / before) * 100).toFixed(2),
          },
        });
        toast.success("Optimization complete 🎉", { description: `HPWL ↓ ${(((before - after) / before) * 100).toFixed(1)}%` });
      } else updateJob(id, { progress: Math.min(99, p) });
    }, 600);
  };

  return (
    <div className="grid grid-cols-12 gap-4">
      <Card className="col-span-12 space-y-5 border-border bg-card/60 p-6 lg:col-span-5">
        <div>
          <h2 className="text-lg font-semibold">New optimization job</h2>
          <p className="text-xs text-muted-foreground">Tune the RL agent and GNN encoder.</p>
        </div>

        <div className="space-y-2">
          <Label>Algorithm</Label>
          <Select value={algo} onValueChange={(v) => setAlgo(v as Job["algorithm"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="PPO">PPO — Proximal Policy Optimization</SelectItem>
              <SelectItem value="A2C">A2C — Advantage Actor-Critic</SelectItem>
              <SelectItem value="DQN">DQN — Deep Q-Network</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between rounded-md border border-border bg-background/50 p-3">
          <div>
            <Label className="text-sm">GNN Encoder</Label>
            <p className="text-xs text-muted-foreground">Graph Neural Network feature extractor</p>
          </div>
          <Switch checked={useGNN} onCheckedChange={setUseGNN} />
        </div>

        {useGNN && (
          <div className="grid grid-cols-3 gap-2">
            <Field label="Hidden ch." value={hidden} onChange={setHidden} />
            <Field label="Layers" value={layers} onChange={setLayers} />
            <Field label="Dropout" value={dropout} step={0.05} onChange={setDropout} />
          </div>
        )}

        <Field label="Timesteps" value={timesteps} step={1000} onChange={setTimesteps} />

        <Button className="w-full" onClick={submit}>
          <Rocket className="mr-2 h-4 w-4" /> Launch job
        </Button>
      </Card>

      <div className="col-span-12 lg:col-span-7">
        <h2 className="mb-3 text-lg font-semibold">Job tracker</h2>
        <div className="space-y-2">
          {jobs.length === 0 && (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No jobs yet. Launch one to see live progress.
            </div>
          )}
          {jobs.map((j) => {
            const d = designs.find((x) => x.id === j.designId);
            const Icon = j.status === "completed" ? CheckCircle2 : j.status === "failed" ? AlertCircle : Loader2;
            const color = j.status === "completed" ? "text-neon" : j.status === "failed" ? "text-destructive" : "text-accent";
            return (
              <Card key={j.id} className="border-border bg-card/60 p-4">
                <div className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${color} ${j.status === "running" ? "animate-spin" : ""}`} />
                  <div className="font-mono text-sm">{d?.name ?? "?"}</div>
                  <span className="rounded bg-muted px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {j.algorithm}{j.useGNN ? " · GNN" : ""}
                  </span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {j.timesteps.toLocaleString()} steps
                  </span>
                </div>
                <Progress value={j.progress} className="mt-3 h-1.5" />
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="capitalize">{j.status}</span>
                  {j.metrics && (
                    <span className="font-mono text-neon">
                      HPWL ↓ {j.metrics.improvement}% · reward {j.metrics.reward}
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input type="number" step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
