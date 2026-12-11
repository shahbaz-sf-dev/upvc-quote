"use client";
import { motion } from "motion/react";
import { sheetArea, type CutLine } from "@/lib/cutting";
import type { BarPlan } from "@/lib/optimizer";

/** Headline numbers: bars to order, glass and mesh area, pieces to cut. */
export function MaterialSummary({ lines, plans }: { lines: CutLine[]; plans: BarPlan[] }) {
  const glass = sheetArea(lines, "Glass"), mesh = sheetArea(lines, "Mesh"), panel = sheetArea(lines, "Panels");
  const glassPcs = lines.filter((l) => l.section === "Glass").reduce((s, l) => s + l.qty, 0);
  const cuts = lines.filter((l) => l.bar).reduce((s, l) => s + l.qty, 0);
  const tiles = [
    { label: "Profile bars", value: String(plans.filter((p) => p.profile !== "Steel reinforcement").reduce((s, p) => s + p.bars.length, 0)), sub: `${cuts} cuts in all`, tone: "from-brand to-[#1fb5c9]" },
    { label: "Glass", value: `${(glass * 10.7639).toFixed(1)} sq.ft`, sub: `${glassPcs} pcs · ${glass.toFixed(2)} m²`, tone: "from-[#2b9fc0] to-[#7cc6dc]" },
    { label: "Steel bars", value: String(plans.find((p) => p.profile === "Steel reinforcement")?.bars.length ?? 0), sub: "reinforcement", tone: "from-[#56636e] to-[#8b99a5]" },
    mesh || panel
      ? { label: mesh ? "Mesh cloth" : "Door panels", value: `${((mesh || panel) * 10.7639).toFixed(1)} sq.ft`, sub: `${(mesh || panel).toFixed(2)} m²`, tone: "from-[#e0533a] to-[#ffb547]" }
      : null,
  ].filter(Boolean) as { label: string; value: string; sub: string; tone: string }[];

  return (
    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
      {tiles.map((t, i) => (
        <motion.div key={t.label} initial={{ opacity: 0, y: 12, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: i * 0.06, type: "spring", stiffness: 300, damping: 24 }}
          className={`print-card rounded-3xl bg-gradient-to-br ${t.tone} p-4 text-white shadow-soft`}>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80">{t.label}</p>
          <p className="mt-1 font-display text-2xl font-extrabold leading-tight">{t.value}</p>
          <p className="text-xs text-white/85">{t.sub}</p>
        </motion.div>
      ))}
    </div>
  );
}
