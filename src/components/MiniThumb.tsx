import type { Design } from "@/lib/types";
import { COMPONENT_PACKS } from "@/lib/componentPacks";

export function MiniThumb({ design }: { design: Design }) {
  const ms = design.placements[1].macros;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full rounded bg-background bg-techgrid">
      {ms.map((m) => {
        const spec = COMPONENT_PACKS[m.kind];
        return (
          <rect
            key={m.id}
            x={m.x * 100}
            y={m.y * 100}
            width={Math.max(0.5, m.w * 100)}
            height={Math.max(0.5, m.h * 100)}
            fill={spec.color}
            fillOpacity={0.85}
            stroke={spec.stroke}
            strokeWidth={0.2}
          />
        );
      })}
    </svg>
  );
}
