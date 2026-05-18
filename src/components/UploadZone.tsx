import { useDropzone } from "react-dropzone";
import { Upload, FileBox } from "lucide-react";
import { useStore } from "@/lib/store";
import { generateDesign } from "@/lib/mock";
import { toast } from "sonner";

export function UploadZone({ compact = false }: { compact?: boolean }) {
  const addDesign = useStore((s) => s.addDesign);
  const selectDesign = useStore((s) => s.selectDesign);
  const setSection = useStore((s) => s.setSection);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "application/octet-stream": [".pt", ".graph", ".graph.pt"],
      "application/json": [".json"],
    },
    onDrop: (files) => {
      files.forEach((f, i) => {
        const seed = Math.floor(Math.random() * 1e6) + i;
        const d = generateDesign(f.name.replace(/\.(pt|json|graph)$/i, ""), seed);
        addDesign(d);
        selectDesign(d.id);
        toast.success(`Parsed ${f.name}`, { description: `${d.numMacros} macros · HPWL ${d.placements[0].hpwl}` });
      });
      setSection("viewer");
    },
  });

  return (
    <div
      {...getRootProps()}
      className={`group relative cursor-pointer rounded-xl border-2 border-dashed transition-all ${
        isDragActive
          ? "border-primary bg-primary/5 glow"
          : "border-border hover:border-primary/60 hover:bg-card/50"
      } ${compact ? "p-6" : "p-12"}`}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center text-center">
        <div className="mb-3 rounded-full bg-primary/10 p-4 ring-1 ring-primary/30 transition group-hover:ring-primary/60">
          {isDragActive ? <FileBox className="h-7 w-7 text-primary" /> : <Upload className="h-7 w-7 text-primary" />}
        </div>
        <div className="text-base font-medium">
          {isDragActive ? "Drop your graph files" : "Drop chip graphs or click to browse"}
        </div>
        <div className="mt-1 text-sm text-muted-foreground">
          Supports <span className="font-mono text-foreground/80">.pt</span>,{" "}
          <span className="font-mono text-foreground/80">.graph.pt</span>,{" "}
          <span className="font-mono text-foreground/80">.json</span>
        </div>
      </div>
    </div>
  );
}
