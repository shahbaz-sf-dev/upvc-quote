"use client";
import { forwardRef } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Copy, Pencil, Scissors, Trash2 } from "lucide-react";
import { WindowSketch } from "@/components/sketch/WindowSketch";
import { Button } from "@/components/ui/Button";
import { inr } from "@/lib/format";
import { itemTitle, type LineCalc } from "@/lib/pricing";
import type { WindowItem } from "@/lib/types";

interface Props {
  it: WindowItem; index: number; calc: LineCalc; len: (mm: number) => string; cutHref: string;
  onEdit: () => void; onDuplicate: () => void; onRemove: () => void;
}

export const WindowCard = forwardRef<HTMLElement, Props>(function WindowCard({ it, index, calc, len, cutHref, onEdit, onDuplicate, onRemove }, ref) {
  return (
    <motion.article
      ref={ref} layout
      initial={{ opacity: 0, scale: 0.92, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      whileHover={{ y: -3 }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-soft transition-shadow hover:shadow-lift"
    >
      <button onClick={onEdit} className="paper relative aspect-[100/72] cursor-pointer border-b border-line" aria-label={`Edit W${index + 1}`}>
        <WindowSketch item={it} len={len} />
        <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-0.5 text-xs font-bold text-white shadow">W{index + 1}</span>
        {it.qty > 1 && <span className="absolute right-3 top-3 rounded-full bg-sun px-2.5 py-0.5 text-xs font-bold text-[#3b2a00] shadow">×{it.qty}</span>}
      </button>
      <div className="grid gap-0.5 px-4 pb-1 pt-3 text-sm text-mute">
        <b className="truncate text-base text-ink">{it.loc || "Untitled"}</b>
        <span className="truncate">{itemTitle(it)}</span>
        <span className="tabular">{len(it.w)} × {len(it.h)}</span>
        <span className="tabular">{calc.ft} = {+calc.a.toFixed(2)} sq.ft</span>
        <span className="mt-1 font-display text-2xl font-bold text-ink">{inr(calc.amt)}</span>
      </div>
      <div className="mt-auto flex gap-1.5 p-3 pt-2">
        <Button size="sm" variant="soft" className="flex-1" onClick={onEdit} icon={<Pencil size={15} />}>Edit</Button>
        <Button size="sm" variant="outline" onClick={onDuplicate} aria-label="Duplicate" title="Duplicate"><Copy size={15} /></Button>
        <Link href={cutHref} title="Cutting sizes" aria-label="Cutting sizes"
          className="inline-flex h-9 items-center rounded-xl border border-line px-3 text-ink transition hover:border-brand/50 hover:bg-card-2"><Scissors size={15} /></Link>
        <Button size="sm" variant="danger" onClick={onRemove} aria-label="Remove" title="Remove"><Trash2 size={15} /></Button>
      </div>
    </motion.article>
  );
});
