// Builds the quotation PDF (A4) with jsPDF. jsPDF is loaded only when a PDF is asked for.
import type { jsPDF as JsPDF } from "jspdf";
import { geo, FILL_RGB, type Shape } from "./geometry";
import { addDays, dmy, fmt, units, words } from "./format";
import { calcItem, calcTotals, itemExtras, itemTitle } from "./pricing";
import type { Profile, QuoteData, Settings } from "./types";

type RGB = [number, number, number];
const INK: RGB = [27, 31, 36];

function drawShapes(d: JsPDF, ops: Shape[], ox: number, oy: number) {
  for (const o of ops) {
    if (o.t === "r") {
      d.setLineDashPattern([], 0); d.setDrawColor(...INK); d.setLineWidth(o.lw);
      d.setFillColor(...FILL_RGB[o.f]); d.rect(ox + o.x, oy + o.y, o.w, o.h, "FD");
    } else if (o.t === "l") {
      d.setLineDashPattern(o.d ? [o.d, o.d] : [], 0);
      if (o.c) d.setDrawColor(138, 148, 156); else d.setDrawColor(...INK);
      d.setLineWidth(o.lw); d.line(ox + o.x1, oy + o.y1, ox + o.x2, oy + o.y2);
    } else if (o.t === "p") {
      d.setFillColor(...INK);
      d.triangle(ox + o.p[0], oy + o.p[1], ox + o.p[2], oy + o.p[3], ox + o.p[4], oy + o.p[5], "F");
    } else {
      d.setTextColor(...INK); d.setFont("helvetica", "normal"); d.setFontSize(o.z * 2.835);
      if (o.rot) { const tw = d.getTextWidth(o.s); d.text(o.s, ox + o.x + o.z * 0.35, oy + o.y + tw / 2, { angle: 90 }); }
      else d.text(o.s, ox + o.x, oy + o.y, { align: "center", baseline: "middle" });
    }
  }
  d.setLineDashPattern([], 0);
}

export async function buildQuotePdf(q: QuoteData, s: Settings, P: Profile, bizName: string): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const d = new jsPDF({ unit: "mm", format: "a4" });
  const M = 12, R = 198, C = q.cust, len = units(s.unit).len;
  const tt = calcTotals(q.items, s, q.disc, q.inst, q.gstPct);
  const rs = (n: number) => "Rs. " + fmt(n);
  const tx = (t: string | string[], x: number, y: number, o?: Parameters<JsPDF["text"]>[3]) => d.text(t, x, y, o || {});
  const ink = () => d.setTextColor(20, 24, 28), gr = () => d.setTextColor(91, 102, 112);
  const font = (w: string, z: number) => { d.setFont("helvetica", w); d.setFontSize(z); };
  const TL: RGB = [14, 110, 140], name = P.shopName || bizName || "";
  const page2 = () => {
    d.addPage(); d.setFillColor(...TL); d.rect(0, 0, 210, 11, "F"); d.setTextColor(255);
    font("bold", 9); tx(name, M, 7.2); font("normal", 9); tx("Quotation " + C.no, R, 7.2, { align: "right" });
    return 19;
  };

  // Header: logo, shop details, quotation box
  let lx = M, hb = 30;
  if (P.logo && P.logoW && P.logoH) {
    const sc = Math.min(42 / P.logoW, 24 / P.logoH), w = P.logoW * sc, h = P.logoH * sc;
    try { d.addImage(P.logo, P.logo.startsWith("data:image/png") ? "PNG" : "JPEG", M, 10, w, h); lx = M + w + 5; hb = Math.max(hb, 10 + h); } catch { /* skip bad logo */ }
  }
  const hw = 118 - (lx - M);
  ink(); font("bold", 16); tx(d.splitTextToSize(name, hw)[0], lx, 15);
  let hy = 15;
  if (P.tagline) { font("italic", 9); d.setTextColor(...TL); tx(d.splitTextToSize(P.tagline, hw)[0], lx, hy += 5); }
  font("normal", 8.5); gr();
  for (const l of [P.addr, [P.phone, P.email].filter(Boolean).join("  |  "), P.gst ? "GSTIN: " + P.gst : ""].filter(Boolean))
    for (const line of (d.splitTextToSize(l, hw) as string[]).slice(0, 2)) tx(line, lx, hy += 4.3);
  hb = Math.max(hb, hy + 3);
  d.setTextColor(...TL); font("bold", 18); tx("QUOTATION", R, 15, { align: "right" });
  ink(); font("normal", 9);
  tx("No: " + C.no, R, 21, { align: "right" });
  tx("Date: " + dmy(C.date), R, 25.5, { align: "right" });
  tx("Valid till: " + dmy(addDays(C.date, C.valid)), R, 30, { align: "right" });
  d.setDrawColor(...TL); d.setLineWidth(0.8); d.line(M, hb, R, hb);

  // Customer
  let y = hb + 8;
  gr(); font("normal", 8.5); tx("Quotation for", M, y);
  ink(); font("bold", 12); tx(C.name || "-", M, y + 6); font("normal", 9);
  let cy = y + 11.5;
  if (C.phone) { tx("Phone: " + C.phone, M, cy); cy += 4.5; }
  if (C.addr) { const ls = d.splitTextToSize("Site: " + C.addr, 120); tx(ls, M, cy); cy += ls.length * 4.2; }
  gr(); tx(`${tt.cnt} pcs  |  ${tt.area.toFixed(2)} sq.ft total`, R, y + 6, { align: "right" });
  y = Math.max(cy, y + 14) + 3;
  ink(); tx("We are pleased to quote for uPVC windows and doors as per the details and sketches below.", M, y); y += 6;

  // Window cards
  const CH = 58;
  q.items.forEach((it, i) => {
    if (y + CH > 284) y = page2();
    const c = calcItem(it, s), x = 96;
    d.setDrawColor(217, 224, 229); d.setLineWidth(0.3); d.roundedRect(M, y, 186, CH - 3, 2, 2, "S");
    drawShapes(d, geo(it, 78, CH - 6, len), M + 1.5, y + 1.5);
    ink(); font("bold", 11); tx(d.splitTextToSize(`W${i + 1}  ${it.loc || ""}`, 68)[0], x, y + 8); tx(rs(c.amt), R - 3, y + 8, { align: "right" });
    font("normal", 9); d.setTextColor(...TL); tx(d.splitTextToSize(itemTitle(it).replace("·", "-"), 98)[0], x, y + 13);
    const rows: [string, string | number][] = [
      ["Size (W x H)", `${len(it.w)} x ${len(it.h)}` + (+it.top > 0 ? `  (top fixed ${len(it.top)})` : "")],
      ["Area", `${c.ft.replace("×", "x")} = ${+c.a.toFixed(2)} sq.ft each`], ["Quantity", it.qty],
      ["Glass", s.glass[it.glass]?.[0] ?? "-"], ["Profile colour", s.cols[it.col]?.[0] ?? "-"],
      ["Extras", itemExtras(it) || "-"], ["Rate", rs(c.per) + " per sq.ft"],
    ];
    rows.forEach((r, j) => { gr(); tx(r[0], x, y + 19.5 + j * 4.5); ink(); tx(d.splitTextToSize(String(r[1]), 72)[0], x + 27, y + 19.5 + j * 4.5); });
    if (it.note) { gr(); font("italic", 8.5); tx(d.splitTextToSize("Note: " + it.note, 98)[0], x, y + 52); }
    y += CH;
  });

  // Specifications: each product used, once
  const used: { k: string; name: string; desc: string }[] = [];
  for (const it of q.items) {
    const k = it.pid || it.pname;
    if (!used.some((u) => u.k === k)) {
      const p = s.products.find((p) => p.id === it.pid);
      used.push({ k, name: p?.name || it.pname, desc: p?.desc || "" });
    }
  }
  const specs = used.filter((u) => u.desc.trim());
  if (specs.length) {
    if (y + 20 > 284) y = page2();
    y += 4; ink(); font("bold", 11); tx("Specifications", M, y); y += 6;
    for (const sp of specs) {
      font("normal", 8.8);
      const ls = d.splitTextToSize(sp.desc, 186);
      if (y + 5 + ls.length * 4 > 284) y = page2();
      ink(); font("bold", 9.5); tx(sp.name, M, y); y += 4.6;
      gr(); font("normal", 8.8); tx(ls, M, y); y += ls.length * 4 + 3;
    }
  }

  // Totals
  if (y + 64 > 284) y = page2();
  y += 3; const x1 = 120; font("normal", 9.5);
  const rows: [string, number][] = [["Subtotal", tt.sub]];
  if (+q.disc) rows.push([`Discount (${q.disc}%)`, -tt.da]);
  if (+q.inst) rows.push(["Installation & transport", +q.inst]);
  rows.push(["Taxable amount", tt.tx], [`GST (${q.gstPct}%)`, tt.g]);
  const y0 = y;
  rows.forEach((r) => { gr(); tx(r[0], x1, y); ink(); tx((r[1] < 0 ? "- " : "") + rs(Math.abs(r[1])), R, y, { align: "right" }); y += 5.6; });
  d.setFillColor(...TL); d.rect(x1 - 3, y - 3.5, R - x1 + 6, 9, "F");
  d.setTextColor(255); font("bold", 11); tx("Grand total", x1, y + 2.4); tx(rs(tt.grand), R, y + 2.4, { align: "right" });
  gr(); font("normal", 8.5); tx("Amount in words", M, y0);
  ink(); font("bold", 9.5);
  const wl = d.splitTextToSize("Rupees " + words(tt.grand) + " Only", 96); tx(wl, M, y0 + 5);
  y = Math.max(y + 14, y0 + 5 + wl.length * 4.5 + 6);

  if (q.terms) {
    if (y + 14 > 284) y = page2();
    ink(); font("bold", 10); tx("Terms & conditions", M, y); y += 5.5; font("normal", 8.8); gr();
    for (const l of d.splitTextToSize(q.terms, 186) as string[]) {
      if (y > 284) { y = page2(); font("normal", 8.8); gr(); }
      tx(l, M, y); y += 4.3;
    }
  }
  if (y + 24 > 284) y = page2();
  y += 10; ink(); font("bold", 10); tx("For " + name, R, y, { align: "right" });
  font("normal", 9); gr(); tx("Authorised signatory", R, y + 16, { align: "right" });

  const np = d.getNumberOfPages();
  for (let p = 1; p <= np; p++) {
    d.setPage(p); font("normal", 7.5); d.setTextColor(140, 148, 156);
    tx(`${name}  |  Quotation ${C.no}`, M, 292); tx(`Page ${p} of ${np}`, R, 292, { align: "right" });
  }
  return d.output("blob");
}

export const pdfFileName = (q: QuoteData) =>
  ("Quotation " + (q.cust.no || "") + " " + (q.cust.name || "")).replace(/[^\w\s.-]/g, "").trim().replace(/\s+/g, " ") + ".pdf";
