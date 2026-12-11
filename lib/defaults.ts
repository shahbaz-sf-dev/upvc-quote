import type { CutSettings, DrawStyle, Option, Product, Profile, Settings } from "./types";

export const DRAW: Record<DrawStyle, string> = {
  sliding: "Sliding, 2-track",
  slmesh: "Sliding, 3-track with mesh",
  casement: "Casement (side-hung)",
  fixed: "Fixed glass",
  louver: "Louvers",
  vent: "Top-hung ventilator",
  tilt: "Tilt & turn",
  cdoor: "Casement door",
  sdoor: "Sliding door",
};

export const TERMS = `1. Rates are per sq.ft of opening size, with width and height each rounded up to the next half foot; final billing on actual site measurement.
2. 50% advance with order, balance before dispatch.
3. Delivery within 3-4 weeks from order confirmation and final measurement.
4. Installation includes fixing and silicone sealing. Civil, plaster and scaffolding work by the customer.
5. Warranty: 10 years on uPVC profile, 1 year on hardware, against manufacturing defects.
6. GST extra as applicable. Prices valid for the period shown above.`;

/** Typical sizes for a 60 mm uPVC system. Every fabricator should check these against their supplier's catalogue. */
export const defaultCut = (): CutSettings => ({
  barLen: 5800, kerf: 4, weld: 3, steel: 100,
  frameFace: 60, mullFace: 80,
  csSashFace: 75, csLap: 8,
  slSashFace: 50, slInsert: 12, slOverlap: 40,
  bite: 14, bead: 4, meshCloth: 40,
  louverPitch: 95, louverBlade: 10, panelPct: 30,
});

const P = (id: string, name: string, draw: DrawStyle, n: number, rate: number, desc: string): Product =>
  ({ id, name, draw, n, rate, desc });

export const defaultSettings = (): Settings => ({
  unit: "mm",
  gstPct: 18,
  terms: TERMS,
  meshR: 60,
  grillR: 90,
  prefix: "Q-" + new Date().getFullYear() + "-",
  glass: [["5mm clear", 0], ["5mm toughened", 60], ["8mm toughened", 110], ["DGU 5-12-5", 280], ["5mm frosted", 40], ["5mm reflective", 70]],
  cols: [["White", 0], ["Woodgrain foil", 120], ["Anthracite grey", 150]],
  products: [
    P("p1", "2-track sliding window", "sliding", 2, 550, "Lead-free uPVC profile with galvanised steel reinforcement. Two sliding shutters on twin tracks with smooth rollers, EPDM gaskets, interlock and crescent lock."),
    P("p2", "3-track sliding window with mesh", "slmesh", 3, 700, "Three-track uPVC frame: two glass shutters plus a sliding insect-mesh shutter. Steel-reinforced profile, wool-pile weather seals and multi-point lock."),
    P("p3", "Casement window", "casement", 2, 650, "Side-hung opening shutters with friction stays, multi-point locking handle and double EPDM gaskets for a tight seal against dust and rain."),
    P("p4", "Fixed glass window", "fixed", 1, 350, "Non-opening uPVC frame with glazing beads. Maximum light and view; ideal for staircases and large openings."),
    P("p5", "Louvers", "louver", 1, 450, "uPVC frame with adjustable glass louver blades for ventilation in bathrooms and utility areas. Blades tilt with a single lever."),
    P("p6", "Casement door", "cdoor", 1, 850, "Heavy-duty door profile with steel reinforcement, 3D hinges, multi-point lock with cylinder and handle set, and a lower solid panel."),
    P("p7", "Sliding door", "sdoor", 2, 750, "Large sliding door shutters on a low-threshold track with heavy-duty rollers, interlock and key lock. Suited to balconies and terraces."),
  ],
  cut: defaultCut(),
});

export const defaultProfile = (name = ""): Profile =>
  ({ shopName: name, tagline: "", addr: "", phone: "", email: "", gst: "", logo: "", logoW: 0, logoH: 0 });

/* Firestore can't store nested arrays: glass/cols are [name, rate] pairs in memory, {name, rate} objects in the database. */
const OPT_KEYS = ["glass", "cols"] as const;
type Raw = Record<string, unknown>;

const unpackOpts = (v: unknown, d: Option[]): Option[] =>
  Array.isArray(v) && v.length
    ? v.map((r) => (Array.isArray(r) ? [String(r[0]), +r[1] || 0] : [String((r as Raw)?.name ?? ""), +((r as Raw)?.rate as number) || 0]))
    : d;

export function packSettings(s: Settings): Raw {
  const o: Raw = JSON.parse(JSON.stringify(s));
  for (const k of OPT_KEYS) o[k] = s[k].map(([name, rate]) => ({ name, rate }));
  return o;
}

export function mergeSettings(raw?: Raw | null): Settings {
  const d = defaultSettings();
  const s = (raw || {}) as Partial<Settings> & Raw;
  return {
    ...d,
    ...s,
    products: Array.isArray(s.products) ? (s.products as Product[]) : d.products,
    glass: unpackOpts(s.glass, d.glass),
    cols: unpackOpts(s.cols, d.cols),
    cut: { ...d.cut, ...((s.cut as Partial<CutSettings>) || {}) },
  } as Settings;
}
