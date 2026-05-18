import { Command, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { toast } from "sonner";

export function Topbar() {
  const designs = useStore((s) => s.designs);
  const selectedId = useStore((s) => s.selectedDesignId);
  const selectDesign = useStore((s) => s.selectDesign);
  const addJob = useStore((s) => s.addJob);
  const updateJob = useStore((s) => s.updateJob);
  const setSection = useStore((s) => s.setSection);

  const runSmokeTest = () => {
    if (!selectedId) {
      toast.error("Select a design first");
      return;
    }
    const id = `job_${Date.now().toString(36)}`;
    addJob({
      id, designId: selectedId, algorithm: "PPO", useGNN: true, timesteps: 2000,
      status: "running", progress: 0, startedAt: Date.now(),
    });
    setSection("optimize");
    toast.success("Smoke test started", { description: "PPO · 2,000 timesteps" });
    let p = 0;
    const t = setInterval(() => {
      p += 8 + Math.random() * 12;
      if (p >= 100) {
        clearInterval(t);
        const design = designs.find((d) => d.id === selectedId)!;
        const before = design.placements[0].hpwl;
        const after = design.placements[1].hpwl;
        updateJob(id, {
          status: "completed", progress: 100, completedAt: Date.now(),
          metrics: {
            reward: +(Math.random() * 5 + 8).toFixed(2),
            episodeLen: 256,
            hpwlBefore: before, hpwlAfter: after,
            improvement: +(((before - after) / before) * 100).toFixed(2),
          },
        });
        toast.success("Smoke test complete 🎉");
      } else updateJob(id, { progress: Math.min(99, p) });
    }, 400);
  };

  return (
    <header className="flex h-14 items-center gap-3 border-b border-border bg-card/40 px-4 backdrop-blur">
      <select
        value={selectedId ?? ""}
        onChange={(e) => selectDesign(e.target.value || null)}
        className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-mono"
      >
        <option value="">— Select design —</option>
        {designs.map((d) => (
          <option key={d.id} value={d.id}>{d.name}</option>
        ))}
      </select>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={runSmokeTest}>
          <FlaskConical className="mr-1 h-4 w-4" /> Smoke test
        </Button>
        <kbd className="hidden items-center gap-1 rounded border border-border bg-muted px-2 py-1 text-[10px] font-mono text-muted-foreground sm:inline-flex">
          <Command className="h-3 w-3" /> K
        </kbd>
      </div>
    </header>
  );
}
