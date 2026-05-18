import { Cpu, LayoutDashboard, Eye, Rocket, BarChart3, Images, Github } from "lucide-react";
import { useStore, type Section } from "@/lib/store";

const items: { id: Section; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "viewer", label: "Design Viewer", icon: Eye },
  { id: "optimize", label: "Optimize", icon: Rocket },
  { id: "results", label: "Results", icon: BarChart3 },
  { id: "gallery", label: "Gallery", icon: Images },
];

export function Sidebar() {
  const section = useStore((s) => s.section);
  const setSection = useStore((s) => s.setSection);
  const jobs = useStore((s) => s.jobs);
  const running = jobs.filter((j) => j.status === "running" || j.status === "queued").length;

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card/40 backdrop-blur md:flex">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <div className="rounded-md bg-gradient-to-br from-primary to-accent p-1.5 glow">
          <Cpu className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight">MARL Placer</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Hierarchical RL × GNN
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {items.map(({ id, label, icon: Icon }) => {
          const active = section === id;
          return (
            <button
              key={id}
              onClick={() => setSection(id)}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition ${
                active
                  ? "bg-primary/15 text-foreground ring-1 ring-primary/40"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {id === "optimize" && running > 0 && (
                <span className="ml-auto rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-medium text-accent">
                  {running}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-border p-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2"><Github className="h-3 w-3" /> demo build</div>
        <div className="mt-1 font-mono text-[10px]">v0.1 · dark mode</div>
      </div>
    </aside>
  );
}
