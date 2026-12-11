// One list of shapes per window, drawn both to SVG (screen) and to jsPDF (quotation).
import type { DrawStyle } from "./types";

export type Fill = "fr" | "gl" | "so";
export type Shape =
  | { t: "r"; x: number; y: number; w: number; h: number; f: Fill; lw: number }
  | { t: "l"; x1: number; y1: number; x2: number; y2: number; lw: number; d?: number; c?: boolean }
  | { t: "p"; p: number[] }
  | { t: "x"; x: number; y: number; s: string; z: number; rot?: boolean };

export interface SketchInput { draw: DrawStyle; n: number; w: number; h: number; top?: number }

export function geo(it: SketchInput, bw: number, bh: number, len: (mm: number) => string): Shape[] {
  const k = bw / 100, o: Shape[] = [];
  const W = +it.w || 1, H = +it.h || 1, tp = +(it.top || 0), hasTop = tp > 0 && tp < H * 0.8;
  const mL = 12 * k, mT = 10 * k, mR = (hasTop ? 12 : 3) * k, mB = 3 * k;
  const aw = bw - mL - mR, ah = bh - mT - mB, s = Math.min(aw / W, ah / H);
  const fw = W * s, fh = H * s, x0 = mL + (aw - fw) / 2, y0 = mT + (ah - fh) / 2;
  const lw = 0.55 * k, tl = 0.25 * k, ts = 3.6 * k, f = Math.max(1.3 * k, Math.min(fw, fh) * 0.045);

  const R = (x: number, y: number, w: number, h: number, c: Fill, l: number) =>
    o.push({ t: "r", x, y, w: Math.max(0.3, w), h: Math.max(0.3, h), f: c, lw: l });
  const L = (x1: number, y1: number, x2: number, y2: number, d = 0, c = false) =>
    o.push({ t: "l", x1, y1, x2, y2, lw: c ? 0.12 * k : tl, d, c });
  const X = (x: number, y: number, txt: string, rot = false) => o.push({ t: "x", x, y, s: txt, z: ts, rot });
  const A = (x: number, y: number, dx: number, dy: number) => {
    const a = 1.7 * k;
    o.push({ t: "p", p: [x, y, x - dx * a - dy * a * 0.45, y - dy * a - dx * a * 0.45, x - dx * a + dy * a * 0.45, y - dy * a + dx * a * 0.45] });
  };

  R(x0, y0, fw, fh, "fr", lw);
  let my = y0 + f, mh = fh - 2 * f;
  if (hasTop) {
    const th = tp * s;
    R(x0 + f, y0 + f, fw - 2 * f, th - 1.5 * f, "gl", tl);
    X(x0 + fw / 2, y0 + f + (th - 1.5 * f) / 2, "F");
    my = y0 + th + f * 0.5; mh = fh - th - 1.5 * f;
  }
  const n = Math.max(1, Math.min(6, Math.round(+it.n || 1))), mx = x0 + f, pw = (fw - 2 * f) / n, ty = it.draw;
  const door = ty === "cdoor" || ty === "sdoor", slide = ty === "sliding" || ty === "slmesh" || ty === "sdoor";

  for (let i = 0; i < n; i++) {
    const px = mx + i * pw;
    if (ty === "fixed") { R(px, my, pw, mh, "gl", tl); X(px + pw / 2, my + mh / 2, "F"); continue; }
    if (ty === "louver") {
      R(px, my, pw, mh, "gl", tl);
      const st = Math.max(2.2 * k, mh / 9);
      for (let v = my + st; v < my + mh - st * 0.4; v += st) {
        L(px + 0.8 * k, v, px + pw - 0.8 * k, v - st * 0.3);
        L(px + 0.8 * k, v + 0.5 * k, px + pw - 0.8 * k, v - st * 0.3 + 0.5 * k, 0, true);
      }
      continue;
    }
    const sf = Math.min(pw, mh) * 0.06 + 0.5 * k;
    R(px, my, pw, mh, "fr", tl);
    const gx = px + sf, gy = my + sf, gw = pw - 2 * sf, gt = mh - 2 * sf, gh = door ? gt * 0.7 : gt;
    R(gx, gy, gw, gh, "gl", tl);
    if (door) R(gx, gy + gh + sf * 0.5, gw, gt - gh - sf * 0.5, "so", tl);
    const mesh = ty === "slmesh" && i === n - 1 && n > 1;
    if (mesh) {
      const st = Math.max(1.4 * k, gw / 12);
      for (let v = gx + st; v < gx + gw - 0.1; v += st) L(v, gy, v, gy + gh, 0, true);
      for (let v = gy + st; v < gy + gh - 0.1; v += st) L(gx, v, gx + gw, v, 0, true);
    }
    const d = 0.9 * k;
    if (ty === "casement" || ty === "cdoor" || ty === "tilt") {
      const hl = n === 1 || i % 2 === 0, hx = hl ? gx : gx + gw, ox = hl ? gx + gw : gx;
      L(ox, gy, hx, gy + gh / 2, d); L(hx, gy + gh / 2, ox, gy + gh, d);
    }
    if (ty === "tilt") { L(gx, gy, gx + gw / 2, gy + gh, d); L(gx + gw / 2, gy + gh, gx + gw, gy, d); }
    if (ty === "vent") { L(gx, gy + gh, gx + gw / 2, gy, d); L(gx + gw / 2, gy, gx + gw, gy + gh, d); }
    if (slide && !mesh) {
      const dir = i < n / 2 ? 1 : -1, cx = gx + gw / 2, cy = gy + gh / 2, al = Math.min(gw * 0.5, 14 * k);
      L(cx - dir * al / 2, cy, cx + dir * al / 2, cy); A(cx + dir * al / 2, cy, dir, 0);
    }
  }

  const dimH = (xa: number, xb: number, y: number, lab: string) => {
    L(xa, y0 - k, xa, y - 1.5 * k); L(xb, y0 - k, xb, y - 1.5 * k); L(xa, y, xb, y);
    A(xa, y, -1, 0); A(xb, y, 1, 0); X((xa + xb) / 2, y - 2.6 * k, lab);
  };
  const dimV = (ya: number, yb: number, x: number, lab: string, side: number) => {
    const bx = x0 + (side < 0 ? 0 : fw) + side * k;
    L(bx, ya, x + side * 1.5 * k, ya); L(bx, yb, x + side * 1.5 * k, yb); L(x, ya, x, yb);
    A(x, ya, 0, -1); A(x, yb, 0, 1); X(x + side * 2.6 * k, (ya + yb) / 2, lab, true);
  };
  dimH(x0, x0 + fw, y0 - 5 * k, len(W));
  dimV(y0, y0 + fh, x0 - 5 * k, len(H), -1);
  if (hasTop) {
    const th = tp * s;
    dimV(y0, y0 + th, x0 + fw + 5 * k, len(tp), 1);
    dimV(y0 + th, y0 + fh, x0 + fw + 5 * k, len(H - tp), 1);
  }
  return o;
}

export const FILL_HEX: Record<Fill, string> = { fr: "#ffffff", gl: "#cfe6ee", so: "#d3d8dd" };
export const FILL_RGB: Record<Fill, [number, number, number]> = { fr: [255, 255, 255], gl: [207, 230, 238], so: [211, 216, 221] };
