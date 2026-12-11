"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { Layers } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { BarPlan } from "@/lib/optimizer";

const COLORS = ["#0e6e8c", "#1b9ab8", "#45b3c9", "#ff7a59", "#ffb547", "#6d8bd6", "#58b36b"];

/** How many stock bars to order per profile, and how to cut each bar. */
export function BarPlanCard({ plans, barLen }: { plans: BarPlan[]; barLen: number }) {
  const [all, setAll] = useState(false);
  if (!plans.length) return null;
  const totalBars = plans.reduce((s, p) => s + p.bars.length, 0);
  return (
    <Card title="Bar plan" icon={<Layers size={20} />} subtitle={`${totalBars} bars of ${barLen} mm · first-fit cutting plan`}
      action={<Button size="sm" variant="soft" className="no-print" onClick={() => setAll(!all)}>{all ? "Show fewer bars" : "Show every bar"}</Button>}>
      <div className="grid gap-5">
        {plans.map((p) => {
          const names = [...new Set(p.bars.flatMap((b) => b.pieces.map((x) => x.label)))];
          const color = (label: string) => COLORS[names.indexOf(label) % COLORS.length];
          const shown = all ? p.bars : p.bars.slice(0, 4);
          return (
            <div key={p.profile} className="print-card">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-display text-lg font-bold">{p.profile}</p>
                <p className="text-sm text-mute">
                  <b className="text-ink">{p.bars.length} bar{p.bars.length === 1 ? "" : "s"}</b> · {p.pieces} cuts · {(p.totalCut / 1000).toFixed(1)} m ·{" "}
                  <span className={p.wastePct > 25 ? "font-semibold text-accent" : "font-semibold text-ok"}>{p.wastePct}% offcut</span>
                </p>
              </div>
              {p.tooLong.length > 0 && <p className="mb-2 text-sm text-accent">{p.tooLong.length} piece(s) are longer than one bar and need a joint or a longer bar.</p>}
              <div className="grid gap-1.5">
                {shown.map((b, i) => (
                  <div key={i} className="flex h-8 overflow-hidden rounded-lg bg-[repeating-linear-gradient(135deg,var(--card-2),var(--card-2)_6px,var(--line)_6px,var(--line)_8px)] ring-1 ring-line">
                    {b.pieces.map((x, j) => (
                      <motion.div key={j} title={`${x.label}: ${x.len} mm`}
                        initial={{ width: 0 }} animate={{ width: `${(x.len / barLen) * 100}%` }} transition={{ duration: 0.6, delay: i * 0.05 + j * 0.04, ease: [0.22, 1, 0.36, 1] }}
                        className="grid shrink-0 place-items-center overflow-hidden border-r-2 border-card text-[11px] font-semibold text-white"
                        style={{ background: color(x.label) }}>
                        <span className="truncate px-1">{x.len}</span>
                      </motion.div>
                    ))}
                    <span className="ml-auto grid place-items-center px-2 text-[11px] text-mute">{Math.round(b.offcut)}</span>
                  </div>
                ))}
                {!all && p.bars.length > shown.length && <p className="text-xs text-mute">+ {p.bars.length - shown.length} more bar(s)</p>}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-mute">
                {names.map((n) => <span key={n} className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: color(n) }} />{n}</span>)}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
