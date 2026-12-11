"use client";
import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { LogOut, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/layout/AuthShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { FullLoader } from "@/components/ui/Spinner";
import { OnboardForm } from "@/components/admin/OnboardForm";
import { BusinessList } from "@/components/admin/BusinessList";
import { fbAuth, isAdminUser } from "@/lib/firebase";
import { listBusinesses, type AdminBusiness } from "@/lib/db";
import { ADMIN_EMAIL } from "@/lib/config";
import { authMsg } from "@/lib/format";

export default function AdminPage() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [loginErr, setLoginErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<AdminBusiness[] | null>(null);
  const [listErr, setListErr] = useState("");
  const [cred, setCred] = useState("");

  useEffect(() => onAuthStateChanged(fbAuth(), async (u) => {
    if (u && !isAdminUser(u)) {
      await signOut(fbAuth());
      setLoginErr(`Signed in as ${u.email}, but the admin email in lib/config.ts is "${ADMIN_EMAIL}". Make them match, rebuild and redeploy, then retry.`);
      setUser(null); return;
    }
    setUser(u); setBusy(false);
  }), []);

  const load = useCallback(() => {
    listBusinesses().then((l) => { setList(l); setListErr(""); }).catch((e) => setListErr(authMsg(e)));
  }, []);
  useEffect(() => { if (user) load(); }, [user, load]);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoginErr(""); setBusy(true);
    try { await signInWithEmailAndPassword(fbAuth(), String(f.get("e")).trim(), String(f.get("p"))); }
    catch (e2) { setLoginErr(authMsg(e2)); setBusy(false); }
  }

  if (user === undefined) return <FullLoader />;
  if (!user) return (
    <AuthShell title="Admin sign in" subtitle="Only the administrator can sign in here.">
      <form onSubmit={login} className="grid gap-3">
        <Field label="Admin email"><Input name="e" type="email" autoComplete="username" required /></Field>
        <Field label="Password"><PasswordInput name="p" autoComplete="current-password" required /></Field>
        {loginErr && <p className="text-sm text-accent">{loginErr}</p>}
        <Button type="submit" variant="accent" size="lg" loading={busy} className="w-full">Sign in</Button>
      </form>
    </AuthShell>
  );

  const active = (list || []).filter((b) => b.active).length;
  return (
    <>
      <header className="sticky top-0 z-30 bg-brand/90 pt-[env(safe-area-inset-top)] text-white backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-[max(4vw,14px)] py-2.5">
          <span className="flex items-center gap-2 font-display text-lg font-bold"><ShieldCheck size={20} /> Admin · uPVC Quotation</span>
          <Button variant="ghost" className="text-white hover:bg-white/10" icon={<LogOut size={16} />} onClick={() => signOut(fbAuth())}>Sign out</Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-[max(4vw,14px)] pb-12">
        <PageHeader eyebrow="Admin" title="Businesses" subtitle={list ? `${list.length} businesses · ${active} active` : "Loading…"} />
        <OnboardForm onCreated={load} cred={cred} setCred={setCred} />
        <BusinessList list={list} err={listErr} onCred={setCred}
          onChanged={(b) => setList((l) => (l || []).map((x) => (x.id === b.id ? b : x)))} />
      </main>
    </>
  );
}
