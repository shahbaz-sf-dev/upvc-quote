"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { KeyRound, Power, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { resetBusinessPassword, setBusinessActive, type AdminBusiness } from "@/lib/db";
import { authMsg, genPassword } from "@/lib/format";
import { cn } from "@/lib/cn";
import { credText } from "./CredentialsBox";

export function BusinessRow({ b, onChanged, onCred }: { b: AdminBusiness; onChanged: (b: AdminBusiness) => void; onCred: (t: string) => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState<"toggle" | "reset" | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [pw, setPw] = useState("");

  async function toggle() {
    setBusy("toggle");
    try { await setBusinessActive(b.id, !b.active); onChanged({ ...b, active: !b.active }); toast(b.name + (b.active ? " deactivated" : " activated")); }
    catch (e) { toast(authMsg(e)); }
    setBusy(null);
  }
  async function reset() {
    if (pw.length < 6) return toast("Password must be at least 6 characters");
    setBusy("reset");
    try {
      const { uid, email } = await resetBusinessPassword(b, pw);
      onChanged({ ...b, uid, email }); onCred(credText(b.username, pw, b.name));
      setResetOpen(false); setPw("");
      window.scrollTo({ top: 0, behavior: "smooth" }); toast("Password reset. New login details are at the top.");
    } catch (e) { toast(authMsg(e)); }
    setBusy(null);
  }

  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid gap-2 rounded-2xl border border-line p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <b className="text-base">{b.name}</b>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", b.active ? "bg-[#dff3e7] text-[#1f6b3d]" : "bg-accent-2 text-accent")}>{b.active ? "Active" : "Inactive"}</span>
      </div>
      <small className="text-[13px] text-mute">
        Username <b className="text-ink">{b.username}</b>{b.contact ? ` · ${b.contact}` : ""}{b.phone ? ` · ${b.phone}` : ""}
        {b.createdAt?.toDate ? ` · added ${b.createdAt.toDate().toLocaleDateString("en-IN")}` : ""}
      </small>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={b.active ? "danger" : "soft"} loading={busy === "toggle"} onClick={toggle} icon={<Power size={15} />}>{b.active ? "Deactivate" : "Activate"}</Button>
        <Button size="sm" onClick={() => setResetOpen(!resetOpen)} icon={<KeyRound size={15} />}>Reset password</Button>
      </div>
      <AnimatePresence>
        {resetOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex gap-2 overflow-hidden">
            <Input placeholder="New password" value={pw} onChange={(e) => setPw(e.target.value)} minLength={6} />
            <Button variant="soft" size="icon" onClick={() => setPw(genPassword())} aria-label="Generate password"><WandSparkles size={18} /></Button>
            <Button variant="primary" loading={busy === "reset"} onClick={reset}>Save</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
