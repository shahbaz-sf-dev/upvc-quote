import { memo } from "react";
import { geo, FILL_HEX, type SketchInput } from "@/lib/geometry";

interface Props { item: SketchInput; len: (mm: number) => string; bw?: number; bh?: number; className?: string }

/** Draws a window with dimension lines. The same shapes go into the PDF. */
export const WindowSketch = memo(function WindowSketch({ item, len, bw = 100, bh = 72, className }: Props) {
  const shapes = geo(item, bw, bh, len);
  return (
    <svg viewBox={`0 0 ${bw} ${bh}`} role="img" aria-label="Window sketch" className={className}>
      {shapes.map((o, i) => {
        if (o.t === "r") return <rect key={i} x={o.x} y={o.y} width={o.w} height={o.h} fill={FILL_HEX[o.f]} stroke="#1b1f24" strokeWidth={o.lw} />;
        if (o.t === "l") return <line key={i} x1={o.x1} y1={o.y1} x2={o.x2} y2={o.y2} stroke={o.c ? "#8a949c" : "#1b1f24"} strokeWidth={o.lw} strokeDasharray={o.d ? `${o.d} ${o.d}` : undefined} />;
        if (o.t === "p") return <polygon key={i} points={o.p.join(" ")} fill="#1b1f24" />;
        return (
          <text key={i} x={o.x} y={o.y} fontSize={o.z} fontFamily="Inter,Arial,sans-serif" fontWeight={500} fill="#1b1f24"
            textAnchor="middle" dominantBaseline="central" transform={o.rot ? `rotate(-90 ${o.x} ${o.y})` : undefined}>{o.s}</text>
        );
      })}
    </svg>
  );
});
