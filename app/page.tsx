"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { FullLoader } from "@/components/ui/Spinner";
import { fbAuth, isAdminUser } from "@/lib/firebase";
import { signInWithUsername } from "@/lib/db";
import { authMsg, cleanUser } from "@/lib/format";

export default function SignInPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const working = useRef(false);

  useEffect(() => {
    const m = new URLSearchParams(location.search).get("m");
    if (m) setErr(m);
    return onAuthStateChanged(fbAuth(), (u) => {
      if (u && !working.current) router.replace(isAdminUser(u) ? "/admin/" : "/quote/");
      else setChecking(false);
    });
  }, [router]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErr(""); setBusy(true); working.current = true;
    try {
      await signInWithUsername(cleanUser(String(f.get("u"))), String(f.get("p")));
      router.replace("/quote/");
    } catch (e2) {
      setErr(authMsg(e2)); setBusy(false); working.current = false;
    }
  }

  if (checking) return <FullLoader />;
  return (
    <AuthShell title="uPVC Quotation" subtitle="Quotes, sketches and cutting sizes"
      footer="Forgot your password? Contact the administrator who set up your account.">
      <form onSubmit={submit} className="grid gap-3">
        <Field label="Username"><Input name="u" autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus /></Field>
        <Field label="Password"><PasswordInput name="p" autoComplete="current-password" required /></Field>
        <AnimatePresence>
          {err && <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} exit={{ opacity: 0 }} className="text-sm text-accent">{err}</motion.p>}
        </AnimatePresence>
        <Button type="submit" variant="accent" size="lg" loading={busy} className="mt-1 w-full">
          Sign in <ArrowRight size={18} />
        </Button>
      </form>
    </AuthShell>
  );
}
