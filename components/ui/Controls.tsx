"use client";
import { motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

/** − value + control for small whole numbers such as quantity and panels. */
export function Stepper({ value, onChange, min = 1, max = 99, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label: string }) {
  const set = (v: number) => onChange(Math.max(min, Math.min(max, Math.round(v) || min)));
  const btn = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-brand-ink transition hover:bg-brand-2 disabled:opacity-30";
  return (
    <div className="flex h-11 items-center rounded-xl border border-line bg-card">
      <button type="button" className={btn} onClick={() => set(value - 1)} disabled={value <= min} aria-label={`Fewer ${label}`}><Minus size={18} /></button>
      <motion.input
        key={value} initial={{ scale: 1.25 }} animate={{ scale: 1 }}
        aria-label={label} type="number" inputMode="numeric" value={value}
        onChange={(e) => set(+e.target.value)}
        className="tabular w-full bg-transparent text-center font-semibold focus:outline-none"
      />
      <button type="button" className={btn} onClick={() => set(value + 1)} disabled={value >= max} aria-label={`More ${label}`}><Plus size={18} /></button>
    </div>
  );
}

/** A switch-style checkbox. */
export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className={cn("flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition",
        checked ? "border-brand/50 bg-brand-2" : "border-line bg-card")}>
      <span><span className="block font-medium">{label}</span>{hint && <span className="block text-xs text-mute">{hint}</span>}</span>
      <span className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", checked ? "bg-brand" : "bg-line")}>
        <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 32 }}
          className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow", checked ? "right-0.5" : "left-0.5")} />
      </span>
    </button>
  );
}

/** Pill-shaped choices; the selected one slides into place. */
export function Segmented<T extends string>({ value, options, onChange, id }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; id: string }) {
  return (
    <div className="flex gap-1 rounded-2xl bg-card-2 p-1 ring-1 ring-line" role="radiogroup">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cn("relative h-10 flex-1 cursor-pointer rounded-xl px-3 text-sm font-semibold transition-colors", value === o.value ? "text-white" : "text-mute hover:text-ink")}>
          {value === o.value && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-xl bg-brand shadow" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/** Horizontally scrolling chips, used to pick a product. */
export function Chips<T extends string | number>({ items, value, onPick }: { items: { value: T; label: string }[]; value: T | undefined; onPick: (v: T) => void }) {
  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {items.map((it) => {
        const on = it.value === value;
        return (
          <motion.button key={String(it.value)} type="button" whileTap={{ scale: 0.94 }} aria-pressed={on} onClick={() => onPick(it.value)}
            className={cn("h-10 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors",
              on ? "border-brand bg-brand text-white shadow-[0_6px_14px_-8px_var(--brand)]" : "border-line bg-card hover:border-brand/40")}>
            {it.label}
          </motion.button>
        );
      })}
    </div>
  );
}
