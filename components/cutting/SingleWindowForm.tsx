"use client";
import { Ruler } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Chips, Stepper, Toggle } from "@/components/ui/Controls";
import { Field, NumberInput } from "@/components/ui/Field";
import { WindowSketch } from "@/components/sketch/WindowSketch";
import { DRAW } from "@/lib/defaults";
import type { Units } from "@/lib/format";
import type { DrawStyle } from "@/lib/types";

export interface SingleSpec { draw: DrawStyle; n: number; w: number; h: number; top: number; mesh: boolean; qty: number }

/** Quick calculator: pick a window type, type the size, see the cutting list below. */
export function SingleWindowForm({ spec, onChange, U }: { spec: SingleSpec; onChange: (s: SingleSpec) => void; U: Units }) {
  const set = (p: Partial<SingleSpec>) => onChange({ ...spec, ...p });
  const ok = spec.w >= 200 && spec.h >= 200;
  return (
    <Card title="Window size" icon={<Ruler size={20} />} subtitle="Type the opening size; the cutting sizes update as you type" className="no-print">
      <p className="mb-2 text-[13px] font-medium text-mute">Window type</p>
      <Chips items={Object.entries(DRAW).map(([value, label]) => ({ value: value as DrawStyle, label }))} value={spec.draw}
        onPick={(draw) => set({ draw, n: draw === "slmesh" ? 3 : draw === "fixed" || draw === "louver" || draw === "vent" || draw === "cdoor" ? 1 : 2 })} />
      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_280px]">
        <div className="grid grid-cols-2 gap-3 self-start">
          <Field label={`Width (${U.name})`}><NumberInput decimals value={U.toU(spec.w)} onValue={(v) => set({ w: U.fromU(v) })} /></Field>
          <Field label={`Height (${U.name})`}><NumberInput decimals value={U.toU(spec.h)} onValue={(v) => set({ h: U.fromU(v) })} /></Field>
          <Field label="Panels / shutters"><Stepper label="panels" value={spec.n} min={1} max={6} onChange={(n) => set({ n })} /></Field>
          <Field label="Quantity"><Stepper label="quantity" value={spec.qty} min={1} max={999} onChange={(qty) => set({ qty })} /></Field>
          <Field label={`Top fixed height (${U.name})`}><NumberInput decimals value={U.toU(spec.top)} onValue={(v) => set({ top: U.fromU(v) })} placeholder="0 = none" /></Field>
          <div className="self-end"><Toggle label="Insect mesh" checked={spec.mesh} onChange={(mesh) => set({ mesh })} /></div>
        </div>
        <div className="paper aspect-[100/72] overflow-hidden rounded-2xl border border-line">
          {ok ? <WindowSketch item={spec} len={U.len} /> : <p className="grid size-full place-items-center p-4 text-center text-sm text-accent">Enter a size of at least 200 mm.</p>}
        </div>
      </div>
    </Card>
  );
}
