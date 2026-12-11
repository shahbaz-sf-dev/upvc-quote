"use client";
import { useState } from "react";
import { Building2, WandSparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { onboardBusiness } from "@/lib/db";
import { authMsg, cleanUser, genPassword, validUser } from "@/lib/format";
import { CredentialsBox, credText } from "./CredentialsBox";

export function OnboardForm({ onCreated, cred, setCred }: { onCreated: () => void; cred: string; setCred: (t: string) => void }) {
  const [f, setF] = useState({ name: "", contact: "", phone: "", user: "", pw: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setCred("");
    const user = cleanUser(f.user);
    if (!validUser(user)) return setErr("Username must be 3-30 characters: letters, numbers, dot, dash or underscore, starting with a letter or number.");
    if (f.pw.length < 6) return setErr("Password must be at least 6 characters.");
    setBusy(true);
    try {
      await onboardBusiness({ name: f.name.trim(), contact: f.contact.trim(), phone: f.phone.trim(), user, pw: f.pw });
      setCred(credText(user, f.pw, f.name.trim()));
      setF({ name: "", contact: "", phone: "", user: "", pw: "" });
      onCreated();
    } catch (e2) { setErr(authMsg(e2)); }
    setBusy(false);
  }

  return (
    <Card title="Onboard a business" icon={<Building2 size={20} />} subtitle="Create a login and send the details">
      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        <Field label="Business name" className="col-span-2"><Input value={f.name} onChange={(e) => set({ name: e.target.value })} required /></Field>
        <Field label="Contact person"><Input value={f.contact} onChange={(e) => set({ contact: e.target.value })} /></Field>
        <Field label="Phone"><Input value={f.phone} onChange={(e) => set({ phone: e.target.value })} inputMode="tel" /></Field>
        <Field label="Username (3-30: a-z, 0-9, . _ -)"><Input value={f.user} onChange={(e) => set({ user: e.target.value })} autoCapitalize="none" spellCheck={false} required /></Field>
        <Field label="Password (min. 6)">
          <div className="flex gap-2">
            <Input value={f.pw} onChange={(e) => set({ pw: e.target.value })} required minLength={6} autoComplete="new-password" />
            <Button variant="soft" size="icon" onClick={() => set({ pw: genPassword() })} aria-label="Generate password" title="Generate"><WandSparkles size={18} /></Button>
          </div>
        </Field>
        {err && <p className="col-span-2 text-sm text-accent">{err}</p>}
        <Button type="submit" variant="accent" loading={busy} className="col-span-2">Create business login</Button>
      </form>
      {cred && <CredentialsBox text={cred} />}
    </Card>
  );
}
