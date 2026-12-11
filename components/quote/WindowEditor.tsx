"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Trash2 } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Chips, Stepper, Toggle } from "@/components/ui/Controls";
import { Field, Input, NumberInput, Select } from "@/components/ui/Field";
import { WindowSketch } from "@/components/sketch/WindowSketch";
import { inr, type Units } from "@/lib/format";
import { calcItem } from "@/lib/pricing";
import type { Settings, WindowItem } from "@/lib/types";

interface Props {
  open: boolean; title: string; initial: WindowItem | null; settings: Settings; U: Units; canDelete: boolean;
  onClose: () => void; onSave: (it: WindowItem) => void; onDelete: () => void;
}

/** The add / edit window sheet, with a live sketch and price as you type. */
export function WindowEditor({ open, title, initial, settings, U, canDelete, onClose, onSave, onDelete }: Props) {
  const [E, setE] = useState<WindowItem | null>(initial);
  useEffect(() => { if (open) setE(initial); }, [open, initial]);
  const set = (p: Partial<WindowItem>) => setE((e) => (e ? { ...e, ...p } : e));

  const ok = !!E && E.w >= 100 && E.h >= 100;
  const c = E ? calcItem(E, settings) : null;
  const lenField = (label: string, key: "w" | "h" | "top", placeholder?: string) => (
    <Field label={`${label} (${U.name})`}>
      <NumberInput decimals value={E ? U.toU(E[key]) : 0} onValue={(v) => set({ [key]: U.fromU(v) })} min={0} placeholder={placeholder} />
    </Field>
  );

  return (
    <Sheet open={open && !!E} onClose={onClose} title={title}
      footer={
        <div className="flex gap-2">
          {canDelete && <Button variant="danger" onClick={onDelete} icon={<Trash2 size={16} />}>Delete</Button>}
          <Button variant="accent" className="flex-1" disabled={!ok}
            onClick={() => E && onSave({ ...E, n: Math.max(1, Math.min(6, Math.round(E.n) || 1)), qty: Math.max(1, Math.round(E.qty) || 1) })}>
            Save window
          </Button>
        </div>
      }>
      {E && (
        <>
          <div className="paper relative mx-auto aspect-[100/72] max-h-[38vh] w-full overflow-hidden rounded-2xl border border-line">
            <AnimatePresence mode="wait">
              {ok
                ? <motion.div key={E.draw} className="size-full" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                    <WindowSketch item={E} len={U.len} />
                  </motion.div>
                : <motion.p key="none" className="grid size-full place-items-center p-6 text-center text-sm font-semibold text-accent" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    Enter width and height (at least 100 mm) to see the sketch.
                  </motion.p>}
            </AnimatePresence>
          </div>
          {ok && c && (
            <p className="my-3 text-center text-sm text-mute tabular">
              {U.len(E.w)} × {U.len(E.h)} → {c.ft} = {+c.a.toFixed(2)} sq.ft × {E.qty} @ {inr(c.per)}/sq.ft ={" "}
              <motion.b key={c.amt} initial={{ scale: 1.3, color: "var(--accent)" }} animate={{ scale: 1, color: "var(--ink)" }} className="inline-block text-base">{inr(c.amt)}</motion.b>
            </p>
          )}

          <p className="mb-2 mt-1 text-[13px] font-medium text-mute">Product</p>
          {settings.products.length
            ? <Chips items={settings.products.map((p) => ({ value: p.id, label: p.name }))} value={E.pid}
                onPick={(id) => { const p = settings.products.find((x) => x.id === id)!; set({ pid: p.id, pname: p.name, draw: p.draw, n: p.n, rate: p.rate }); }} />
            : <p className="text-sm text-mute">Add products in Business profile first.</p>}

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Location / label" className="col-span-2"><Input value={E.loc} onChange={(e) => set({ loc: e.target.value })} placeholder="e.g. Kitchen" /></Field>
            {lenField("Width", "w")}
            {lenField("Height", "h")}
            <Field label="Panels / shutters"><Stepper label="panels" value={E.n} min={1} max={6} onChange={(n) => set({ n })} /></Field>
            <Field label="Quantity"><Stepper label="quantity" value={E.qty} min={1} max={999} onChange={(qty) => set({ qty })} /></Field>
            {lenField("Top fixed height", "top", "0 = none")}
            <Field label="Base rate (₹/sq.ft)"><NumberInput decimals value={E.rate} onValue={(rate) => set({ rate })} /></Field>
            <Field label="Glass">
              <Select value={E.glass} onChange={(e) => set({ glass: +e.target.value })}>
                {settings.glass.map((g, i) => <option key={i} value={i}>{g[0]}{g[1] ? ` (+₹${g[1]})` : ""}</option>)}
              </Select>
            </Field>
            <Field label="Profile colour">
              <Select value={E.col} onChange={(e) => set({ col: +e.target.value })}>
                {settings.cols.map((g, i) => <option key={i} value={i}>{g[0]}{g[1] ? ` (+₹${g[1]})` : ""}</option>)}
              </Select>
            </Field>
            <Toggle label="Insect mesh" hint={`+₹${settings.meshR}/sq.ft`} checked={E.mesh} onChange={(mesh) => set({ mesh })} />
            <Toggle label="Safety grill" hint={`+₹${settings.grillR}/sq.ft`} checked={E.grill} onChange={(grill) => set({ grill })} />
            <Field label="Note (optional, printed on PDF)" className="col-span-2"><Input value={E.note} onChange={(e) => set({ note: e.target.value })} /></Field>
          </div>
        </>
      )}
    </Sheet>
  );
}
