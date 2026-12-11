// Every Firestore read and write in one place. Paths match the first version of the app:
//   usernames/{username}, logins/{uid}, businesses/{bid}, businesses/{bid}/quotes/{qid}
import {
  collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc, writeBatch,
} from "firebase/firestore";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { creatorAuth, fbAuth, fbDb } from "./firebase";
import { LOGIN_DOMAIN } from "./config";
import { defaultProfile, defaultSettings, packSettings } from "./defaults";
import type { Business, Profile, QuoteData, QuoteSummary, Settings } from "./types";

const db = fbDb;
const quotesCol = (bid: string) => collection(db(), "businesses", bid, "quotes");

/* ---------- sign-in ---------- */
export async function signInWithUsername(username: string, password: string) {
  const s = await getDoc(doc(db(), "usernames", username));
  if (!s.exists()) throw { code: "auth/invalid-credential" };
  await signInWithEmailAndPassword(fbAuth(), s.data().email, password);
}

export async function loadBusinessFor(uid: string): Promise<{ bid: string; biz: Business }> {
  const l = await getDoc(doc(db(), "logins", uid));
  if (!l.exists()) throw new Error("This login is not linked to any business.");
  const bid = l.data().bid as string;
  const b = await getDoc(doc(db(), "businesses", bid));
  if (!b.exists() || !b.data().active) throw new Error("inactive");
  return { bid, biz: b.data() as Business };
}

/* ---------- business profile & settings ---------- */
export const saveBusiness = (bid: string, profile: Profile, settings: Settings) =>
  updateDoc(doc(db(), "businesses", bid), { profile: { ...profile }, settings: packSettings(settings), updatedAt: serverTimestamp() });

export const saveLastNo = (bid: string, lastNo: string) => updateDoc(doc(db(), "businesses", bid), { lastNo });

/* ---------- quotes ---------- */
export const newQuoteId = (bid: string) => doc(quotesCol(bid)).id;

export async function getQuote(bid: string, qid: string): Promise<Partial<QuoteData> | null> {
  const s = await getDoc(doc(quotesCol(bid), qid));
  return s.exists() ? (s.data() as Partial<QuoteData>) : null;
}

export function saveQuote(bid: string, qid: string, data: QuoteData & { total: number; area: number; count: number }, isNew: boolean) {
  const body: Record<string, unknown> = { ...JSON.parse(JSON.stringify(data)), updatedAt: serverTimestamp() };
  if (isNew) body.createdAt = serverTimestamp();
  return setDoc(doc(quotesCol(bid), qid), body, { merge: true });
}

export async function listQuotes(bid: string): Promise<QuoteSummary[]> {
  const r = await getDocs(query(quotesCol(bid), orderBy("updatedAt", "desc"), limit(300)));
  return r.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuoteSummary, "id">) }));
}

export const deleteQuote = (bid: string, qid: string) => deleteDoc(doc(quotesCol(bid), qid));

/* ---------- admin ---------- */
export type AdminBusiness = Business & { id: string };

export async function listBusinesses(): Promise<AdminBusiness[]> {
  const r = await getDocs(query(collection(db(), "businesses"), orderBy("createdAt", "desc")));
  return r.docs.map((d) => ({ id: d.id, ...(d.data() as Business) }));
}

/** Creates a Firebase login on the side, so the admin stays signed in. */
async function newLogin(user: string, pw: string, stamp: boolean) {
  const email = (stamp ? `${user}.${Date.now().toString(36)}` : user) + "@" + LOGIN_DOMAIN;
  const cred = await createUserWithEmailAndPassword(creatorAuth(), email, pw);
  await signOut(creatorAuth());
  return { uid: cred.user.uid, email };
}

export async function onboardBusiness(f: { name: string; contact: string; phone: string; user: string; pw: string }) {
  if ((await getDoc(doc(db(), "usernames", f.user))).exists()) throw new Error("That username is already taken.");
  const { uid, email } = await newLogin(f.user, f.pw, false);
  const bid = doc(collection(db(), "businesses")).id, wb = writeBatch(db());
  wb.set(doc(db(), "businesses", bid), {
    name: f.name, contact: f.contact, phone: f.phone, username: f.user, uid, email, active: true,
    createdAt: serverTimestamp(), lastNo: "", profile: defaultProfile(f.name), settings: packSettings(defaultSettings()),
  });
  wb.set(doc(db(), "logins", uid), { bid });
  wb.set(doc(db(), "usernames", f.user), { email, bid });
  await wb.commit();
}

export const setBusinessActive = (bid: string, active: boolean) => updateDoc(doc(db(), "businesses", bid), { active });

export async function resetBusinessPassword(b: AdminBusiness, pw: string) {
  const { uid, email } = await newLogin(b.username, pw, true), wb = writeBatch(db());
  wb.set(doc(db(), "logins", uid), { bid: b.id });
  if (b.uid) wb.delete(doc(db(), "logins", b.uid));
  wb.update(doc(db(), "businesses", b.id), { uid, email });
  wb.update(doc(db(), "usernames", b.username), { email });
  await wb.commit();
  return { uid, email };
}
