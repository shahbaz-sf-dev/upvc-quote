"use client";
import { AnimatePresence, motion } from "motion/react";
import { Blinds, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Stepper } from "@/components/ui/Controls";
import { Field, Input, NumberInput, Select, TextArea } from "@/components/ui/Field";
import { WindowSketch } from "@/components/sketch/WindowSketch";
import { useToast } from "@/components/ui/Toast";
import { useConfirm } from "@/hooks/useConfirm";
import { useBusiness } from "@/hooks/useBusiness";
import { DRAW } from "@/lib/defaults";
import type { DrawStyle, Product } from "@/lib/types";

export function ProductsCard() {
  const { settings, update, U } = useBusiness();
  const toast = useToast();
  const { armed, ask } = useConfirm<string>();
  const setProducts = (fn: (p: Product[]) => Product[]) => update((d) => ({ ...d, settings: { ...d.settings, products: fn(d.settings.products) } }));
  const patch = (id: string, p: Partial<Product>) => setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const add = () => setProducts((ps) => [...ps, { id: "p" + Date.now().toString(36), name: "New product", draw: "sliding", n: 2, rate: 500, desc: "" }]);
  const remove = (p: Product, i: number) => ask(p.id, () => {
    setProducts((ps) => ps.filter((x) => x.id !== p.id));
    toast("Removed " + p.name, () => setProducts((ps) => [...ps.slice(0, i), p, ...ps.slice(i)]));
  });

  return (
    <Card title="Products & descriptions" icon={<Blinds size={20} />} delay={0.05}
      subtitle="Each product is a chip when you add a window. Its description prints in the PDF."
      action={<Button variant="accent" onClick={add} icon={<Plus size={18} />}>Add product</Button>}>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
        <AnimatePresence mode="popLayout">
          {settings.products.map((p, i) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col overflow-hidden rounded-3xl border border-line">
              <div className="paper aspect-[100/60] border-b border-line">
                <WindowSketch item={{ draw: p.draw, n: p.n, w: 1200, h: 1200 }} len={U.len} bw={100} bh={60} />
              </div>
              <div className="grid grid-cols-2 gap-3 p-3">
                <Field label="Product name" className="col-span-2"><Input value={p.name} onChange={(e) => patch(p.id, { name: e.target.value })} /></Field>
                <Field label="Sketch style" className="col-span-2">
                  <Select value={p.draw} onChange={(e) => patch(p.id, { draw: e.target.value as DrawStyle })}>
                    {Object.entries(DRAW).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </Select>
                </Field>
                <Field label="Default panels"><Stepper label="panels" value={p.n} min={1} max={6} onChange={(n) => patch(p.id, { n })} /></Field>
                <Field label="Base rate (₹/sq.ft)"><NumberInput decimals value={p.rate} onValue={(rate) => patch(p.id, { rate })} /></Field>
                <Field label="Description (printed on PDF)" className="col-span-2"><TextArea rows={4} value={p.desc} onChange={(e) => patch(p.id, { desc: e.target.value })} /></Field>
                <Button variant="danger" className="col-span-2" icon={<Trash2 size={16} />} onClick={() => remove(p, i)}>
                  {armed === p.id ? "Tap again to remove" : "Remove product"}
                </Button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {!settings.products.length && <p className="text-sm text-mute">No products. Add at least one so you can make quotations.</p>}
    </Card>
  );
}
