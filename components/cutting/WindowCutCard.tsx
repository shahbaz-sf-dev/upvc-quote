"use client";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { WindowSketch } from "@/components/sketch/WindowSketch";
import { CutTable } from "./CutTable";
import type { CutLine } from "@/lib/cutting";
import type { SketchInput } from "@/lib/geometry";

interface Props { title: string; subtitle: string; item: SketchInput; lines: CutLine[]; warnings: string[]; len: (mm: number) => string; inches: boolean; delay?: number }

/** One window: its sketch beside its cutting list (sizes for ONE piece). */
export function WindowCutCard({ title, subtitle, item, lines, warnings, len, inches, delay }: Props) {
  return (
    <Card title={title} subtitle={subtitle} delay={delay}>
      <div className="grid gap-4 md:grid-cols-[240px_1fr]">
        <div className="paper aspect-[100/72] self-start overflow-hidden rounded-2xl border border-line"><WindowSketch item={item} len={len} /></div>
        <div>
          {warnings.map((w) => (
            <p key={w} className="mb-2 flex items-start gap-2 rounded-xl bg-accent-2 px-3 py-2 text-sm text-accent"><AlertTriangle size={16} className="mt-0.5 shrink-0" />{w}</p>
          ))}
          <CutTable lines={lines} inches={inches} />
        </div>
      </div>
    </Card>
  );
}
