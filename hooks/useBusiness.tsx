"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { fbAuth, isAdminUser } from "@/lib/firebase";
import { loadBusinessFor, saveBusiness } from "@/lib/db";
import { defaultProfile, mergeSettings } from "@/lib/defaults";
import { authMsg, units } from "@/lib/format";
import type { Business, Profile, Settings } from "@/lib/types";
import { useDebouncedSave, type SaveState } from "./useDebouncedSave";
import { useToast } from "@/components/ui/Toast";
import { FullLoader } from "@/components/ui/Spinner";

interface BusinessCtx {
  user: User;
  bid: string;
  biz: Business;
  profile: Profile;
  settings: Settings;
  U: ReturnType<typeof units>;
  /** Change profile or settings; saved automatically. */
  update: (fn: (d: { profile: Profile; settings: Settings }) => { profile: Profile; settings: Settings }) => void;
  saveState: SaveState;
  setLastNo: (n: string) => void;
  signOutNow: () => void;
}

const Ctx = createContext<BusinessCtx | null>(null);
export function useBusiness() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBusiness must be used inside <BusinessProvider>");
  return c;
}

/** Signs the business user in (or sends them to the sign-in page) and shares their profile and settings with every page. */
export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = useState<{ user: User; bid: string; biz: Business; profile: Profile; settings: Settings } | null>(null);

  useEffect(() => {
    const stop = onAuthStateChanged(fbAuth(), async (u) => {
      stop();
      if (!u) return router.replace("/");
      if (isAdminUser(u)) return router.replace("/admin/");
      try {
        const { bid, biz } = await loadBusinessFor(u.uid);
        setState({ user: u, bid, biz, profile: { ...defaultProfile(biz.name), ...biz.profile }, settings: mergeSettings(biz.settings) });
      } catch (e) {
        const err = e as { code?: string; message?: string };
        const m = err.code === "permission-denied" || err.message === "inactive"
          ? "This business account is inactive. Please contact the administrator." : authMsg(e);
        await signOut(fbAuth()).catch(() => {});
        router.replace("/?m=" + encodeURIComponent(m));
      }
    });
    return stop;
  }, [router]);

  const { state: saveState, schedule } = useDebouncedSave(async () => {
    if (!state) return;
    try { await saveBusiness(state.bid, state.profile, state.settings); }
    catch (e) { toast("Could not save: " + authMsg(e)); throw e; }
  }, 700);

  const update = useCallback<BusinessCtx["update"]>((fn) => {
    setState((s) => (s ? { ...s, ...fn({ profile: s.profile, settings: s.settings }) } : s));
    schedule();
  }, [schedule]);

  const setLastNo = useCallback((n: string) => setState((s) => (s ? { ...s, biz: { ...s.biz, lastNo: n } } : s)), []);
  const signOutNow = useCallback(() => { signOut(fbAuth()).then(() => router.replace("/")); }, [router]);

  const value = useMemo(
    () => (state ? { ...state, U: units(state.settings.unit), update, saveState, setLastNo, signOutNow } : null),
    [state, update, saveState, setLastNo, signOutNow],
  );

  if (!value) return <FullLoader />;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
