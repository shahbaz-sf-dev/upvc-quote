"use client";
import { SlidersHorizontal } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Controls";
import { Field, Input, NumberInput, TextArea } from "@/components/ui/Field";
import { useBusiness } from "@/hooks/useBusiness";
import type { Settings, Unit } from "@/lib/types";

export function DefaultsCard() {
  const { settings, update } = useBusiness();
  const set = (p: Partial<Settings>) => update((d) => ({ ...d, settings: { ...d.settings, ...p } }));
  return (
    <Card title="Quotation defaults" icon={<SlidersHorizontal size={20} />} delay={0.15}>
      <p className="mb-2 font-semibold">Measure sizes in</p>
      <Segmented<Unit> id="unit" value={settings.unit} onChange={(unit) => set({ unit })}
        options={[{ value: "mm", label: "Millimetres" }, { value: "in", label: "Inches" }]} />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field label="GST (%)"><NumberInput decimals value={settings.gstPct} onValue={(gstPct) => set({ gstPct })} /></Field>
        <Field label="Quote number prefix"><Input value={settings.prefix} onChange={(e) => set({ prefix: e.target.value })} /></Field>
        <Field label="Terms & conditions" className="col-span-2"><TextArea rows={7} value={settings.terms} onChange={(e) => set({ terms: e.target.value })} /></Field>
      </div>
    </Card>
  );
}
