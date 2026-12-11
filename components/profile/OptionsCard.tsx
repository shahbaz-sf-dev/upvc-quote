"use client";
import { AnimatePresence, motion } from "motion/react";
import { Palette, Plus, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, NumberInput } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { useBusiness } from "@/hooks/useBusiness";
import type { Option } from "@/lib/types";

type Key = "glass" | "cols";

function OptionRows({ k, title, addLabel }: { k: Key; title: string; addLabel: string }) {
  const { settings, update } = useBusiness();
  const toast = useToast();
  const rows = settings[k];
  const setRows = (fn: (r: Option[]) => Option[]) => update((d) => ({ ...d, settings: { ...d.settings, [k]: fn(d.settings[k]) } }));
  const remove = (i: number) => {
    if (rows.length < 2) return toast("Keep at least one option");
    const gone = rows[i];
    setRows((r) => r.filter((_, j) => j !== i));
    toast("Removed " + gone[0], () => setRows((r) => [...r.slice(0, i), gone, ...r.slice(i)]));
  };
  return (
    <div>
      <p className="mb-2 font-semibold">{title}</p>
      <div className="grid gap-2">
        <AnimatePresence initial={false}>
          {rows.map((r, i) => (
            <motion.div key={i} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-[minmax(0,1fr)_110px_44px] items-end gap-2">
              <Field label="Name"><Input value={r[0]} onChange={(e) => setRows((rs) => rs.map((x, j) => (j === i ? [e.target.value, x[1]] : x)))} /></Field>
              <Field label="₹/sq.ft"><NumberInput decimals value={r[1]} onValue={(v) => setRows((rs) => rs.map((x, j) => (j === i ? [x[0], v] : x)))} /></Field>
              <Button variant="ghost" size="icon" onClick={() => remove(i)} aria-label={`Remove ${r[0]}`}><X size={18} /></Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Button size="sm" variant="soft" className="mt-2" icon={<Plus size={16} />} onClick={() => setRows((r) => [...r, ["New option", 0]])}>{addLabel}</Button>
    </div>
  );
}

export function OptionsCard() {
  const { settings, update } = useBusiness();
  const set = (p: Partial<typeof settings>) => update((d) => ({ ...d, settings: { ...d.settings, ...p } }));
  return (
    <Card title="Glass, colours & extras" icon={<Palette size={20} />} subtitle="Add-on rates per sq.ft" delay={0.1}>
      <div className="grid gap-6 md:grid-cols-2">
        <OptionRows k="glass" title="Glass options" addLabel="Glass option" />
        <OptionRows k="cols" title="Profile colours" addLabel="Colour" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4">
        <Field label="Insect mesh add-on (₹/sq.ft)"><NumberInput decimals value={settings.meshR} onValue={(meshR) => set({ meshR })} /></Field>
        <Field label="Safety grill add-on (₹/sq.ft)"><NumberInput decimals value={settings.grillR} onValue={(grillR) => set({ grillR })} /></Field>
      </div>
    </Card>
  );
}
