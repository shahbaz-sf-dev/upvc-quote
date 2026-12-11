import { ftSize, sqft } from "./format";
import type { Settings, WindowItem } from "./types";

/** a = billed sq.ft per piece, ft = billed size such as "4.5 × 6 ft", per = rate per sq.ft, amt = line amount. */
export interface LineCalc { a: number; ft: string; per: number; amt: number }
export interface Totals { sub: number; da: number; tx: number; g: number; grand: number; area: number; cnt: number }

/** Price of one window line: area per piece, rate per sq.ft with add-ons, and line amount. */
export function calcItem(it: WindowItem, s: Settings): LineCalc {
  const a = sqft(it.w, it.h);
  const per = (+it.rate || 0)
    + (+(s.glass[it.glass]?.[1]) || 0)
    + (+(s.cols[it.col]?.[1]) || 0)
    + (it.mesh ? +s.meshR || 0 : 0)
    + (it.grill ? +s.grillR || 0 : 0);
  return { a, ft: ftSize(it.w, it.h), per, amt: Math.round(a * (+it.qty || 0) * per) };
}

export function calcTotals(items: WindowItem[], s: Settings, disc: number, inst: number, gstPct: number): Totals {
  let sub = 0, area = 0, cnt = 0;
  for (const it of items) {
    const c = calcItem(it, s);
    sub += c.amt; area += c.a * (+it.qty || 0); cnt += +it.qty || 0;
  }
  const da = Math.round(sub * (+disc || 0) / 100);
  const tx = sub - da + (+inst || 0);
  const g = Math.round(tx * (+gstPct || 0) / 100);
  return { sub, da, tx, g, grand: tx + g, area, cnt };
}

export const itemTitle = (it: WindowItem) => (it.pname || "Window") + (it.n > 1 ? ` · ${it.n} panels` : "");
export const itemExtras = (it: WindowItem) => [it.mesh && "Insect mesh", it.grill && "Safety grill"].filter(Boolean).join(", ");
