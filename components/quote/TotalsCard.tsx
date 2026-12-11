"use client";
import { AnimatePresence, motion } from "motion/react";
import { Calculator } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Field, NumberInput } from "@/components/ui/Field";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { inr } from "@/lib/format";
import type { Totals } from "@/lib/pricing";
import type { QuoteData } from "@/lib/types";

type Editable = Pick<QuoteData, "disc" | "inst" | "gstPct">;

export function TotalsCard({ q, t, onChange }: { q: Editable; t: Totals; onChange: (p: Partial<Editable>) => void }) {
  const row = (label: string, value: string, key: string) => (
    <motion.div key={key} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
      className="flex justify-between gap-3 overflow-hidden"><span className="text-mute">{label}</span><span className="tabular">{value}</span></motion.div>
  );
  return (
    <Card title="Totals" icon={<Calculator size={20} />} delay={0.1}>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap-3">
        <Field label="Discount (%)"><NumberInput decimals value={q.disc} onValue={(disc) => onChange({ disc })} /></Field>
        <Field label="Installation & transport (₹)"><NumberInput decimals value={q.inst} onValue={(inst) => onChange({ inst })} /></Field>
        <Field label="GST (%)"><NumberInput decimals value={q.gstPct} onValue={(gstPct) => onChange({ gstPct })} /></Field>
      </div>
      <div className="mt-4 grid gap-2 border-t border-line pt-4">
        <AnimatePresence initial={false}>
          {row("Subtotal", inr(t.sub), "sub")}
          {t.da > 0 && row(`Discount (${+q.disc}%)`, "− " + inr(t.da), "disc")}
          {+q.inst > 0 && row("Installation & transport", inr(q.inst), "inst")}
          {row(`GST (${+q.gstPct}%)`, inr(t.g), "gst")}
        </AnimatePresence>
        <div className="mt-1 flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-brand to-[color-mix(in_oklab,var(--brand),#1fb5c9_45%)] px-4 py-3 font-semibold text-white">
          <span>Grand total</span>
          <span className="font-display text-2xl font-bold"><AnimatedNumber value={t.grand} format={inr} /></span>
        </div>
      </div>
    </Card>
  );
}
