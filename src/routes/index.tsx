import { createFileRoute } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { useStore } from "@/lib/store";
import { Dashboard } from "@/components/sections/Dashboard";
import { DesignViewer } from "@/components/sections/DesignViewer";
import { Optimize } from "@/components/sections/Optimize";
import { Results } from "@/components/sections/Results";
import { Gallery } from "@/components/sections/Gallery";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MARL Placer — Hierarchical Chip Placement Optimizer" },
      { name: "description", content: "Upload chip graphs, run PPO/A2C/DQN with GNN encoders, and benchmark HPWL & density improvements." },
    ],
  }),
  component: App,
});

function App() {
  const section = useStore((s) => s.section);
  return (
    <div className="dark flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {section === "dashboard" && <Dashboard />}
          {section === "viewer" && <DesignViewer />}
          {section === "optimize" && <Optimize />}
          {section === "results" && <Results />}
          {section === "gallery" && <Gallery />}
        </main>
      </div>
      <Toaster theme="dark" richColors position="bottom-right" />
    </div>
  );
}
