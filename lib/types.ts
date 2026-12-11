// Shared data shapes. They match what is stored in Firestore, so quotes made with
// the first version of the app open unchanged.

export type DrawStyle =
  | "sliding" | "slmesh" | "casement" | "fixed" | "louver"
  | "vent" | "tilt" | "cdoor" | "sdoor";

export type Unit = "mm" | "in";

/** [name, add-on rate per sq.ft]. Stored as {name, rate} in Firestore. */
export type Option = [string, number];

export interface Product {
  id: string;
  name: string;
  draw: DrawStyle;
  n: number;
  rate: number;
  desc: string;
}

/** Profile-system sizes used by the cutting-size calculator (all in mm). */
export interface CutSettings {
  barLen: number;      // stock length of one profile / steel bar
  kerf: number;        // saw blade width lost per cut
  weld: number;        // welding allowance added per end of a 45° welded piece
  steel: number;       // steel reinforcement is this much shorter than its profile
  frameFace: number;   // outer frame sight line (outside edge to inside edge)
  mullFace: number;    // mullion / transom / door mid-rail sight line
  csSashFace: number;  // casement & door sash sight line
  csLap: number;       // casement sash laps over the frame on each side
  slSashFace: number;  // sliding shutter sight line
  slInsert: number;    // sliding shutter runs this far into the frame track on each side
  slOverlap: number;   // interlock overlap where two sliding shutters meet
  bite: number;        // glass edge hidden in the rebate on each side (after clearance)
  bead: number;        // glazing bead = glass edge plus this
  meshCloth: number;   // mesh shutter outer size minus this = mesh cloth
  louverPitch: number; // louver blade spacing
  louverBlade: number; // blade length = clear opening width minus this
  panelPct: number;    // door: share of the glazed height that is a solid panel (%)
}

export interface Settings {
  unit: Unit;
  gstPct: number;
  terms: string;
  meshR: number;
  grillR: number;
  prefix: string;
  glass: Option[];
  cols: Option[];
  products: Product[];
  cut: CutSettings;
}

export interface Profile {
  shopName: string;
  tagline: string;
  addr: string;
  phone: string;
  email: string;
  gst: string;
  logo: string;
  logoW: number;
  logoH: number;
}

export interface Business {
  name: string;
  username: string;
  contact?: string;
  phone?: string;
  active: boolean;
  uid?: string;
  email?: string;
  lastNo?: string;
  profile?: Partial<Profile>;
  settings?: Record<string, unknown>;
  createdAt?: { toDate(): Date } | null;
}

export interface WindowItem {
  id: number;
  pid: string;
  pname: string;
  draw: DrawStyle;
  loc: string;
  n: number;
  w: number;   // mm
  h: number;   // mm
  top: number; // mm, top fixed section height (0 = none)
  qty: number;
  glass: number; // index into settings.glass
  col: number;   // index into settings.cols
  mesh: boolean;
  grill: boolean;
  rate: number;
  note: string;
}

export interface Customer {
  name: string;
  phone: string;
  addr: string;
  no: string;
  date: string; // yyyy-mm-dd
  valid: number;
}

export interface QuoteData {
  cust: Customer;
  items: WindowItem[];
  disc: number;
  inst: number;
  gstPct: number;
  terms: string;
}

export interface QuoteSummary {
  id: string;
  cust?: Partial<Customer>;
  total?: number;
  count?: number;
  items?: WindowItem[];
}
