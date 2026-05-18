import { useMemo, useRef, useState, useEffect } from "react";
import type { Macro, Edge } from "@/lib/types";
import { COMPONENT_PACKS, type MacroKind } from "@/lib/componentPacks";

type Props = {
  macros: Macro[];
  edges: Edge[];
  compareMacros?: Macro[];
  showHeatmap?: boolean;
  showEdges?: boolean;
  showLabels?: boolean;
};

export function PlacementCanvas({
  macros,
  edges,
  compareMacros,
  showHeatmap = false,
  showEdges = true,
  showLabels = true,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [tx, setTx] = useState({ x: 0, y: 0, k: 1 });
  const [hover, setHover] = useState<Macro | null>(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(([e]) => {
      setSize({ w: e.contentRect.width, h: e.contentRect.height });
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const heatmap = useMemo(() => {
    if (!showHeatmap) return null;
    const grid = Array.from({ length: 16 }, () => Array(16).fill(0));
    for (const m of macros) {
      const gx = Math.min(15, Math.floor(m.x * 16));
      const gy = Math.min(15, Math.floor(m.y * 16));
      grid[gy][gx] += m.area * 100;
    }
    const max = Math.max(...grid.flat()) || 1;
    return { grid, max };
  }, [macros, showHeatmap]);

  const idx = useMemo(() => new Map(macros.map((m) => [m.id, m])), [macros]);
  const presentKinds = useMemo(() => {
    const s = new Set<MacroKind>();
    macros.forEach((m) => s.add(m.kind));
    return Array.from(s);
  }, [macros]);

  const onWheel = (e: React.WheelEvent) => {
    const k = Math.min(8, Math.max(0.5, tx.k * (e.deltaY < 0 ? 1.15 : 0.87)));
    setTx({ ...tx, k });
  };
  const drag = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: React.MouseEvent) => (drag.current = { x: e.clientX - tx.x, y: e.clientY - tx.y });
  const onMove = (e: React.MouseEvent) => {
    if (!drag.current) return;
    setTx({ ...tx, x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
  };
  const onUp = () => (drag.current = null);

  const S = Math.min(size.w, size.h) - 24;
  const proj = (v: number) => v * S;

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full overflow-hidden rounded-lg border border-border bg-background bg-techgrid"
      onWheel={onWheel}
      onMouseDown={onDown}
      onMouseMove={onMove}
      onMouseUp={onUp}
      onMouseLeave={onUp}
      style={{ cursor: drag.current ? "grabbing" : "grab" }}
    >
      <svg width={size.w} height={size.h} className="select-none">
        <defs>
          {/* Per-kind reusable patterns */}
          {presentKinds.map((k) => {
            const spec = COMPONENT_PACKS[k];
            const id = `pat-${k}`;
            const c = spec.stroke;
            if (spec.pattern === "grid") {
              return (
                <pattern key={id} id={id} width="6" height="6" patternUnits="userSpaceOnUse">
                  <path d="M6 0H0V6" fill="none" stroke={c} strokeOpacity="0.45" strokeWidth="0.5" />
                </pattern>
              );
            }
            if (spec.pattern === "stripes-h") {
              return (
                <pattern key={id} id={id} width="4" height="3" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="1.5" x2="4" y2="1.5" stroke={c} strokeOpacity="0.55" strokeWidth="0.7" />
                </pattern>
              );
            }
            if (spec.pattern === "stripes-v") {
              return (
                <pattern key={id} id={id} width="3" height="4" patternUnits="userSpaceOnUse">
                  <line x1="1.5" y1="0" x2="1.5" y2="4" stroke={c} strokeOpacity="0.55" strokeWidth="0.7" />
                </pattern>
              );
            }
            if (spec.pattern === "dots") {
              return (
                <pattern key={id} id={id} width="5" height="5" patternUnits="userSpaceOnUse">
                  <circle cx="2.5" cy="2.5" r="0.7" fill={c} fillOpacity="0.6" />
                </pattern>
              );
            }
            return <pattern key={id} id={id} width="1" height="1" />;
          })}
        </defs>

        <g transform={`translate(${tx.x + (size.w - S) / 2} ${tx.y + (size.h - S) / 2}) scale(${tx.k})`}>
          {/* die outline */}
          <rect x={0} y={0} width={S} height={S} fill="none" stroke="var(--color-border)" strokeWidth={1} />

          {/* heatmap */}
          {heatmap &&
            heatmap.grid.map((row, gy) =>
              row.map((v, gx) => (
                <rect
                  key={`h${gx}-${gy}`}
                  x={(gx / 16) * S}
                  y={(gy / 16) * S}
                  width={S / 16}
                  height={S / 16}
                  fill={`oklch(0.7 0.18 ${30 + (1 - v / heatmap.max) * 200} / ${(v / heatmap.max) * 0.55})`}
                />
              )),
            )}

          {/* edges */}
          {showEdges &&
            edges.slice(0, 600).map((e, i) => {
              const a = idx.get(e.source);
              const b = idx.get(e.target);
              if (!a || !b) return null;
              return (
                <line
                  key={i}
                  x1={proj(a.x + a.w / 2)}
                  y1={proj(a.y + a.h / 2)}
                  x2={proj(b.x + b.w / 2)}
                  y2={proj(b.y + b.h / 2)}
                  stroke="var(--color-accent)"
                  strokeOpacity={0.15}
                  strokeWidth={0.5}
                />
              );
            })}

          {/* comparison ghost */}
          {compareMacros &&
            compareMacros.map((m) => (
              <rect
                key={`c${m.id}`}
                x={proj(m.x)}
                y={proj(m.y)}
                width={proj(m.w)}
                height={proj(m.h)}
                fill="none"
                stroke="var(--color-accent)"
                strokeDasharray="3 2"
                strokeWidth={0.8}
                opacity={0.7}
              />
            ))}

          {/* macros */}
          {macros.map((m) => {
            const spec = COMPONENT_PACKS[m.kind];
            const x = proj(m.x), y = proj(m.y), w = proj(m.w), h = proj(m.h);
            const cx = x + w / 2, cy = y + h / 2;
            const showLabel = showLabels && w > 26 && h > 14;
            return (
              <g
                key={m.id}
                onMouseEnter={() => setHover(m)}
                onMouseLeave={() => setHover(null)}
                style={{ cursor: "pointer" }}
              >
                {/* base fill */}
                <rect x={x} y={y} width={w} height={h} fill={spec.color} fillOpacity={0.85} />
                {/* pattern overlay */}
                {["grid", "stripes-h", "stripes-v", "dots"].includes(spec.pattern) && (
                  <rect x={x} y={y} width={w} height={h} fill={`url(#pat-${m.kind})`} />
                )}
                {/* special shapes */}
                {spec.pattern === "circle" && (
                  <circle cx={cx} cy={cy} r={Math.min(w, h) * 0.35} fill={spec.stroke} fillOpacity={0.55} />
                )}
                {spec.pattern === "ring" && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={Math.min(w, h) * 0.32}
                    fill="none"
                    stroke={spec.stroke}
                    strokeWidth={0.9}
                  />
                )}
                {/* outline */}
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill="none"
                  stroke={spec.stroke}
                  strokeWidth={hover?.id === m.id ? 1.6 : 0.8}
                />
                {/* pin row hint on large blocks */}
                {w > 30 && h > 18 && (
                  <line
                    x1={x + 2}
                    y1={y + h - 1.5}
                    x2={x + w - 2}
                    y2={y + h - 1.5}
                    stroke={spec.stroke}
                    strokeOpacity={0.6}
                    strokeDasharray="1 1.5"
                    strokeWidth={0.5}
                  />
                )}
                {showLabel && (
                  <text
                    x={cx}
                    y={cy + 2}
                    textAnchor="middle"
                    fontSize={Math.min(9, Math.max(5, w / 7))}
                    fontFamily="JetBrains Mono, monospace"
                    fill="oklch(0.96 0.01 250)"
                    fillOpacity={0.9}
                    style={{ pointerEvents: "none" }}
                  >
                    {spec.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {hover && (
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-border bg-popover/90 px-3 py-2 text-xs font-mono shadow-card backdrop-blur">
          <div className="flex items-center gap-2 text-foreground">
            <span
              className="inline-block h-2 w-2 rounded-sm"
              style={{ background: COMPONENT_PACKS[hover.kind].color }}
            />
            {hover.name}
            <span className="text-muted-foreground">· {COMPONENT_PACKS[hover.kind].full}</span>
          </div>
          <div className="text-muted-foreground">
            x={hover.x.toFixed(3)} y={hover.y.toFixed(3)} · {(hover.w * 100).toFixed(1)}×{(hover.h * 100).toFixed(1)} · area={hover.area}
          </div>
        </div>
      )}

      {/* legend */}
      <div className="absolute left-3 top-3 flex max-w-[60%] flex-wrap gap-1 rounded-md border border-border bg-popover/80 p-1.5 text-[10px] font-mono backdrop-blur">
        {presentKinds.map((k) => {
          const spec = COMPONENT_PACKS[k];
          return (
            <span key={k} className="flex items-center gap-1 rounded px-1.5 py-0.5">
              <span className="h-2 w-2 rounded-sm" style={{ background: spec.color, outline: `1px solid ${spec.stroke}` }} />
              <span className="text-muted-foreground">{spec.label}</span>
            </span>
          );
        })}
      </div>

      <div className="absolute right-3 top-3 flex gap-1 rounded-md border border-border bg-popover/80 p-1 text-xs backdrop-blur">
        <button onClick={() => setTx({ x: 0, y: 0, k: 1 })} className="rounded px-2 py-1 hover:bg-muted">
          Reset
        </button>
        <span className="rounded px-2 py-1 font-mono text-muted-foreground">{(tx.k * 100).toFixed(0)}%</span>
      </div>
    </div>
  );
}
