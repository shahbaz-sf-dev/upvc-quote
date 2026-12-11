"use client";
import { useState } from "react";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { KeyRound } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useToast } from "@/components/ui/Toast";
import { useBusiness } from "@/hooks/useBusiness";
import { authMsg } from "@/lib/format";

export function PasswordCard() {
  const { user } = useBusiness();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const cur = String(f.get("c")), next = String(f.get("n"));
    setErr("");
    if (next !== String(f.get("r"))) return setErr("The new passwords do not match.");
    setBusy(true);
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, cur));
      await updatePassword(user, next);
      form.reset(); toast("Password changed 🔐");
    } catch (e2) {
      const code = (e2 as { code?: string }).code;
      setErr(code === "auth/invalid-credential" || code === "auth/wrong-password" ? "Current password is wrong." : authMsg(e2));
    }
    setBusy(false);
  }

  return (
    <Card title="Change password" icon={<KeyRound size={20} />} delay={0.2}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        <Field label="Current password" className="col-span-2"><PasswordInput name="c" autoComplete="current-password" required /></Field>
        <Field label="New password"><PasswordInput name="n" autoComplete="new-password" minLength={6} required /></Field>
        <Field label="Repeat new password"><PasswordInput name="r" autoComplete="new-password" minLength={6} required /></Field>
        {err && <p className="col-span-2 text-sm text-accent">{err}</p>}
        <Button type="submit" variant="primary" loading={busy} className="col-span-2">Change password</Button>
      </form>
    </Card>
  );
}
