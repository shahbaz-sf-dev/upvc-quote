// Bar optimisation: packs cut pieces into stock bars with "first fit decreasing",
// which is quick and usually within one bar of the best possible plan.
import type { CutLine } from "./cutting";

export interface BarPiece { len: number; label: string }
export interface Bar { pieces: BarPiece[]; used: number; offcut: number }
export interface BarPlan { profile: string; bars: Bar[]; pieces: number; totalCut: number; wastePct: number; tooLong: BarPiece[] }

export function planBars(lines: CutLine[], barLen: number, kerf: number): BarPlan[] {
  const byProfile = new Map<string, BarPiece[]>();
  for (const l of lines) {
    if (!l.bar) continue;
    const list = byProfile.get(l.bar) ?? [];
    for (let i = 0; i < l.qty; i++) list.push({ len: l.a, label: l.name });
    byProfile.set(l.bar, list);
  }

  const plans: BarPlan[] = [];
  for (const [profile, all] of byProfile) {
    const tooLong = all.filter((p) => p.len > barLen);
    const pieces = all.filter((p) => p.len <= barLen).sort((a, b) => b.len - a.len);
    const bars: Bar[] = [];
    for (const p of pieces) {
      const need = p.len + kerf;
      let bar = bars.find((b) => b.offcut >= p.len);
      if (!bar) { bar = { pieces: [], used: 0, offcut: barLen }; bars.push(bar); }
      bar.pieces.push(p);
      bar.used += Math.min(need, bar.offcut);
      bar.offcut = Math.max(0, barLen - bar.used);
    }
    const totalCut = pieces.reduce((s, p) => s + p.len, 0);
    const stock = bars.length * barLen;
    plans.push({ profile, bars, pieces: pieces.length, totalCut, wastePct: stock ? Math.round((1 - totalCut / stock) * 100) : 0, tooLong });
  }
  return plans.sort((a, b) => b.bars.length - a.bars.length);
}
