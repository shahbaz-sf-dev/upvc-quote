"use client";
import { motion } from "motion/react";
import { SECTIONS, type CutLine, type Section } from "@/lib/cutting";
import { cn } from "@/lib/cn";

export const SECTION_STYLE: Record<Section, { dot: string; label: string }> = {
  Profiles: { dot: "bg-brand", label: "uPVC profiles" },
  Steel: { dot: "bg-[#7c8a96]", label: "Steel reinforcement" },
  Glass: { dot: "bg-[#7cc6dc]", label: "Glass" },
  Mesh: { dot: "bg-[#58b36b]", label: "Mesh" },
  Panels: { dot: "bg-[#c9a36b]", label: "Panels" },
  Louvers: { dot: "bg-sun", label: "Louvers" },
  Consumables: { dot: "bg-accent", label: "Seals (approx.)" },
};

/** Size text in mm, with inches alongside when the business measures in inches. */
export function sizeText(l: CutLine, inches: boolean) {
  const inch = (mm: number) => (inches ? ` (${(mm / 25.4).toFixed(2)}")` : "");
  if (l.meters) return `${l.a} m`;
  if (l.b) return `${l.a} × ${l.b} mm` + (inches ? ` (${(l.a / 25.4).toFixed(1)}" × ${(l.b / 25.4).toFixed(1)}")` : "");
  return `${l.a} mm${inch(l.a)}`;
}

/** The cutting list, grouped into profiles, steel, glass, mesh and so on. */
export function CutTable({ lines, inches }: { lines: CutLine[]; inches: boolean }) {
  const groups = SECTIONS.map((s) => ({ s, rows: lines.filter((l) => l.section === s) })).filter((g) => g.rows.length);
  return (
    <div className="grid gap-4">
      {groups.map(({ s, rows }) => (
        <div key={s}>
          <p className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-mute">
            <span className={cn("size-2.5 rounded-full", SECTION_STYLE[s].dot)} />{SECTION_STYLE[s].label}
          </p>
          <div className="overflow-hidden rounded-2xl border border-line">
            <table className="w-full text-sm">
              <thead className="bg-card-2 text-left text-xs text-mute">
                <tr>
                  <th className="px-3 py-2 font-semibold">Part</th>
                  <th className="px-3 py-2 font-semibold">{s === "Consumables" ? "Length" : "Cut size"}</th>
                  <th className="px-3 py-2 text-right font-semibold">Qty</th>
                  {s === "Profiles" || s === "Steel" ? <th className="px-3 py-2 text-right font-semibold">Cut</th> : null}
                </tr>
              </thead>
              <tbody>
                {rows.map((l, i) => (
                  <motion.tr key={`${l.name}-${l.a}-${l.b}-${i}`} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 10) * 0.02 }}
                    className="border-t border-line">
                    <td className="px-3 py-2">{l.name}</td>
                    <td className="tabular px-3 py-2 font-semibold">{sizeText(l, inches)}</td>
                    <td className="tabular px-3 py-2 text-right">{l.meters ? "—" : l.qty}</td>
                    {s === "Profiles" || s === "Steel" ? (
                      <td className="px-3 py-2 text-right">
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", l.angle === 45 ? "bg-brand-2 text-brand-ink" : "bg-card-2 text-mute")}>{l.angle}°</span>
                      </td>
                    ) : null}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
