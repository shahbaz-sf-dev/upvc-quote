import type { Unit } from "./types";

export const fmt = (n: number) => Math.round(+n || 0).toLocaleString("en-IN");
export const inr = (n: number) => "₹" + fmt(n);

const iso = (d: Date) =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const today = () => iso(new Date());
export const dmy = (s?: string) => (s || "").split("-").reverse().join("-");
export const addDays = (s: string, n: number) => {
  const [y, m, d] = (s || today()).split("-").map(Number);
  return iso(new Date(y, m - 1, d + (+n || 0)));
};

export const MM_PER_FT = 304.8;
/** Size in feet for billing, rounded UP to the next half foot: 4.2 ft → 4.5 ft, 5.8 ft → 6 ft. */
export const billFt = (mm: number) => Math.max(0, Math.ceil((+mm || 0) / MM_PER_FT * 2 - 1e-6) / 2);
/** Billed area in sq.ft, from the rounded width and height. */
export const sqft = (w: number, h: number) => billFt(w) * billFt(h);
/** "4.5 × 6 ft" */
export const ftSize = (w: number, h: number) => `${billFt(w)} × ${billFt(h)} ft`;

/** Length helpers for the business's chosen unit. Everything is stored in mm. */
export function units(unit: Unit) {
  return {
    len: (mm: number) => (unit === "in" ? +(mm / 25.4).toFixed(1) + '"' : Math.round(mm) + " mm"),
    toU: (mm: number) => (unit === "in" ? +(mm / 25.4).toFixed(2) : Math.round(mm)),
    fromU: (v: number) => (unit === "in" ? v * 25.4 : v),
    name: unit === "in" ? "inch" : "mm",
  };
}
export type Units = ReturnType<typeof units>;

export const cleanUser = (u: string) => String(u || "").trim().toLowerCase();
export const validUser = (u: string) => /^[a-z0-9][a-z0-9._-]{2,29}$/.test(u);

export function genPassword() {
  const c = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint32Array(9)), (x) => c[x % c.length]).join("");
}

const AUTH_MSG: Record<string, string> = {
  "auth/invalid-credential": "Wrong username or password.",
  "auth/wrong-password": "Wrong username or password.",
  "auth/user-not-found": "Wrong username or password.",
  "auth/email-already-in-use": "That username is already taken.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/network-request-failed": "No internet connection.",
  "auth/too-many-requests": "Too many tries. Wait a minute and try again.",
  "auth/requires-recent-login": "Please sign out and sign in again, then retry.",
  "permission-denied": "You do not have access to this.",
};
export function authMsg(e: unknown): string {
  const err = e as { code?: string; message?: string } | undefined;
  return (err?.code && AUTH_MSG[err.code]) || err?.message || String(e);
}

/* Rupees in words, Indian system (lakh, crore). */
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
  "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const w2 = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""));
const w3 = (n: number) =>
  (n >= 100 ? ONES[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " : "") : "") + (n % 100 ? w2(n % 100) : "");
export function words(v: number): string {
  let n = Math.round(v);
  if (!n) return "Zero";
  const parts: string[] = [];
  const cr = Math.floor(n / 1e7); n %= 1e7;
  const lk = Math.floor(n / 1e5); n %= 1e5;
  const th = Math.floor(n / 1e3); n %= 1e3;
  if (cr) parts.push(words(cr) + " Crore");
  if (lk) parts.push(w2(lk) + " Lakh");
  if (th) parts.push(w2(th) + " Thousand");
  if (n) parts.push(w3(n));
  return parts.join(" ");
}
