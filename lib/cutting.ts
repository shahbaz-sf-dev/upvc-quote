// Cutting sizes for one window: profile pieces, steel, glass, mesh, panels and louvers.
// Every size is in mm and comes from the opening size plus the profile-system sizes in CutSettings.
import type { CutSettings, DrawStyle } from "./types";

export type Section = "Profiles" | "Steel" | "Glass" | "Mesh" | "Panels" | "Louvers" | "Consumables";
export const SECTIONS: Section[] = ["Profiles", "Steel", "Glass", "Mesh", "Panels", "Louvers", "Consumables"];

export interface CutLine {
  section: Section;
  name: string;
  /** Length for linear pieces; width for sheets. */
  a: number;
  /** Height for sheets (glass, mesh cloth, panels). */
  b?: number;
  /** Pieces for ONE window. */
  qty: number;
  angle?: 45 | 90;
  /** Profile bar this piece is cut from, for bar optimisation. */
  bar?: string;
  /** Running length in metres (consumables). */
  meters?: boolean;
}

export interface CutInput { draw: DrawStyle; n: number; w: number; h: number; top?: number; mesh?: boolean }

export interface CutResult {
  lines: CutLine[];
  warnings: string[];
}

const r = (v: number) => Math.round(v);
const SLIDING: DrawStyle[] = ["sliding", "slmesh", "sdoor"];
const DOORS: DrawStyle[] = ["cdoor", "sdoor"];

export function cutWindow(it: CutInput, c: CutSettings): CutResult {
  const L: CutLine[] = [];
  const warnings: string[] = [];
  const W = +it.w || 0, H = +it.h || 0, n = Math.max(1, Math.min(6, Math.round(+it.n || 1)));
  const F = c.frameFace, Mu = c.mullFace, weld2 = 2 * c.weld;
  if (W < 200 || H < 200) return { lines: [], warnings: ["Enter a width and height of at least 200 mm."] };

  const welded = (section: Section, name: string, len: number, qty: number, bar: string) => {
    L.push({ section, name, a: r(len + weld2), qty, angle: 45, bar });
    if (section === "Profiles" && len - c.steel > 50)
      L.push({ section: "Steel", name: `${name} steel`, a: r(len - c.steel), qty, angle: 90, bar: "Steel reinforcement" });
  };
  const straight = (name: string, len: number, qty: number, bar: string, steel = true) => {
    L.push({ section: "Profiles", name, a: r(len), qty, angle: 90, bar });
    if (steel && len - c.steel > 50)
      L.push({ section: "Steel", name: `${name} steel`, a: r(len - c.steel), qty, angle: 90, bar: "Steel reinforcement" });
  };
  const sheet = (section: Section, name: string, w: number, h: number, qty: number) => {
    if (w <= 0 || h <= 0) { warnings.push(`${name} works out too small. Check the size or the profile settings.`); return; }
    L.push({ section, name, a: r(w), b: r(h), qty });
  };
  const beads = (gw: number, gh: number, qty: number) => {
    L.push({ section: "Profiles", name: "Glazing bead (width)", a: r(gw + c.bead), qty: 2 * qty, angle: 45, bar: "Glazing bead" });
    L.push({ section: "Profiles", name: "Glazing bead (height)", a: r(gh + c.bead), qty: 2 * qty, angle: 45, bar: "Glazing bead" });
  };
  const gasket = (gw: number, gh: number, qty: number) => 2 * 2 * (gw + gh) * qty; // both faces of the glass

  // 1. Outer frame, always
  welded("Profiles", "Frame (width)", W, 2, "Outer frame");
  welded("Profiles", "Frame (height)", H, 2, "Outer frame");

  // 2. Optional top fixed section, split off by a transom
  const tp = +(it.top || 0), hasTop = tp > 0 && tp < H * 0.8;
  const clearW = W - 2 * F;
  let clearH = H - 2 * F;
  let gasketMm = 0, woolMm = 0;
  if (hasTop) {
    straight("Transom", clearW, 1, "Mullion / transom");
    const topH = tp - F - Mu / 2;
    clearH = H - tp - F - Mu / 2;
    const gw = clearW + 2 * c.bite, gh = topH + 2 * c.bite;
    sheet("Glass", "Top fixed glass", gw, gh, 1);
    beads(gw, gh, 1); gasketMm += gasket(gw, gh, 1);
  }
  if (clearW <= 0 || clearH <= 0) return { lines: L, warnings: ["The frame is larger than the opening. Check the frame sight line."] };

  const ty = it.draw;

  // 3. Fixed glass or louvers: panels divided by mullions, glazed straight into the frame
  if (ty === "fixed" || ty === "louver") {
    if (n > 1) straight("Mullion", clearH, n - 1, "Mullion / transom");
    const pw = (clearW - (n - 1) * Mu) / n;
    if (ty === "fixed") {
      const gw = pw + 2 * c.bite, gh = clearH + 2 * c.bite;
      sheet("Glass", "Fixed glass", gw, gh, n);
      beads(gw, gh, n); gasketMm += gasket(gw, gh, n);
    } else {
      const blades = Math.max(1, Math.floor(clearH / c.louverPitch));
      L.push({ section: "Louvers", name: "Louver blade", a: r(pw - c.louverBlade), qty: blades * n });
      L.push({ section: "Louvers", name: "Louver carrier (pair)", a: r(clearH), qty: n });
    }
  }

  // 4. Sliding windows and doors: shutters on tracks, meeting at interlocks
  else if (SLIDING.includes(ty)) {
    const nMesh = ty === "slmesh" ? (n > 1 ? 1 : 0) : it.mesh ? Math.max(1, Math.floor(n / 2)) : 0;
    const nGlass = ty === "slmesh" ? Math.max(1, n - 1) : n;
    const sw = (clearW + 2 * c.slInsert + (nGlass - 1) * c.slOverlap) / nGlass;
    const sh = clearH + 2 * c.slInsert;
    welded("Profiles", "Shutter (width)", sw, 2 * nGlass, "Sliding shutter");
    welded("Profiles", "Shutter (height)", sh, 2 * nGlass, "Sliding shutter");
    if (nGlass > 1) L.push({ section: "Profiles", name: "Interlock", a: r(sh), qty: 2 * (nGlass - 1), angle: 90, bar: "Interlock" });
    const gw = sw - 2 * c.slSashFace + 2 * c.bite;
    const glazedH = sh - 2 * c.slSashFace;
    if (DOORS.includes(ty)) door(gw, glazedH, sw - 2 * c.slSashFace, nGlass);
    else {
      const gh = glazedH + 2 * c.bite;
      sheet("Glass", "Shutter glass", gw, gh, nGlass);
      beads(gw, gh, nGlass); gasketMm += gasket(gw, gh, nGlass);
    }
    woolMm += 2 * (sw + sh) * nGlass;
    if (nMesh) {
      welded("Profiles", "Mesh shutter (width)", sw, 2 * nMesh, "Mesh shutter");
      welded("Profiles", "Mesh shutter (height)", sh, 2 * nMesh, "Mesh shutter");
      sheet("Mesh", "Mesh cloth", sw - c.meshCloth, sh - c.meshCloth, nMesh);
      woolMm += 2 * (sw + sh) * nMesh;
    }
  }

  // 5. Casement, tilt & turn, top-hung vent and casement doors: sashes lapping over frame and mullions
  else {
    if (n > 1) straight("Mullion", clearH, n - 1, "Mullion / transom");
    const pw = (clearW - (n - 1) * Mu) / n;
    const sw = pw + 2 * c.csLap, sh = clearH + 2 * c.csLap;
    welded("Profiles", "Sash (width)", sw, 2 * n, "Casement sash");
    welded("Profiles", "Sash (height)", sh, 2 * n, "Casement sash");
    const gw = sw - 2 * c.csSashFace + 2 * c.bite;
    const glazedH = sh - 2 * c.csSashFace;
    if (DOORS.includes(ty)) door(gw, glazedH, sw - 2 * c.csSashFace, n);
    else { sheet("Glass", "Sash glass", gw, glazedH + 2 * c.bite, n); beads(gw, glazedH + 2 * c.bite, n); gasketMm += gasket(gw, glazedH + 2 * c.bite, n); }
    if (it.mesh) {
      welded("Profiles", "Mesh frame (width)", pw, 2 * n, "Mesh shutter");
      welded("Profiles", "Mesh frame (height)", clearH, 2 * n, "Mesh shutter");
      sheet("Mesh", "Mesh cloth", pw - c.meshCloth, clearH - c.meshCloth, n);
    }
  }

  // Door sash: glass on top, a mid-rail, and a solid panel below
  function door(gw: number, glazedH: number, railLen: number, count: number) {
    const inner = glazedH - Mu;
    const panelH = inner * c.panelPct / 100, glassH = inner - panelH;
    straight("Door mid-rail", railLen, count, "Mullion / transom");
    sheet("Glass", "Door glass", gw, glassH + 2 * c.bite, count);
    sheet("Panels", "Door panel", gw, panelH + 2 * c.bite, count);
    beads(gw, glassH + 2 * c.bite, count); beads(gw, panelH + 2 * c.bite, count);
    gasketMm += gasket(gw, glassH + 2 * c.bite, count) + gasket(gw, panelH + 2 * c.bite, count);
  }

  if (gasketMm) L.push({ section: "Consumables", name: "EPDM glazing gasket", a: +(gasketMm / 1000).toFixed(1), qty: 1, meters: true });
  if (woolMm) L.push({ section: "Consumables", name: "Wool-pile weather seal", a: +(woolMm / 1000).toFixed(1), qty: 1, meters: true });

  for (const l of L) if (l.bar && l.a > c.barLen) warnings.push(`${l.name} (${l.a} mm) is longer than one ${c.barLen} mm bar.`);
  return { lines: L, warnings };
}

/** Merges the same piece across windows, multiplying by each window's quantity. */
export function mergeLines(groups: { lines: CutLine[]; qty: number }[]): CutLine[] {
  const map = new Map<string, CutLine>();
  for (const g of groups) for (const l of g.lines) {
    const key = l.meters ? `${l.section}|${l.name}` : `${l.section}|${l.name}|${l.a}|${l.b ?? ""}|${l.angle ?? ""}`;
    const prev = map.get(key);
    if (!prev) map.set(key, { ...l, qty: l.meters ? 1 : l.qty * g.qty, a: l.meters ? +(l.a * g.qty).toFixed(1) : l.a });
    else if (l.meters) prev.a = +(prev.a + l.a * g.qty).toFixed(1);
    else prev.qty += l.qty * g.qty;
  }
  return [...map.values()].sort((x, y) => SECTIONS.indexOf(x.section) - SECTIONS.indexOf(y.section) || y.a - x.a);
}

/** Total sheet area in sq.m for each sheet section. */
export function sheetArea(lines: CutLine[], section: Section) {
  return lines.filter((l) => l.section === section && l.b).reduce((s, l) => s + (l.a * (l.b || 0) * l.qty) / 1e6, 0);
}
