// Firebase is started lazily, in the browser only, so static pre-rendering never touches it.
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, initializeAuth, inMemoryPersistence, type Auth } from "firebase/auth";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, type Firestore,
} from "firebase/firestore";
import { firebaseConfig, ADMIN_EMAIL } from "./config";

let app: FirebaseApp | undefined;
let db: Firestore | undefined;
let creator: Auth | undefined;

export function fbApp(): FirebaseApp {
  return app ?? (app = getApps().find((a) => a.name === "[DEFAULT]") ?? initializeApp(firebaseConfig));
}

export const fbAuth = (): Auth => getAuth(fbApp());

/** Firestore with an offline cache, so quotes keep saving without a network. */
export function fbDb(): Firestore {
  if (db) return db;
  try {
    db = initializeFirestore(fbApp(), {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    db = initializeFirestore(fbApp(), {});
  }
  return db;
}

/** A second, in-memory sign-in used only by the admin to create logins without signing out. */
export function creatorAuth(): Auth {
  return creator ?? (creator = initializeAuth(initializeApp(firebaseConfig, "creator"), { persistence: inMemoryPersistence }));
}

export const isAdminUser = (u: { email?: string | null } | null | undefined) =>
  !!u && (u.email || "").toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
