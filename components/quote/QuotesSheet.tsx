"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, Trash2 } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/components/ui/Toast";
import { deleteQuote, listQuotes } from "@/lib/db";
import { authMsg, dmy, inr } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { QuoteSummary } from "@/lib/types";

interface Props { open: boolean; bid: string; currentId: string; onClose: () => void; onOpen: (id: string) => Promise<boolean>; onDeletedCurrent: () => void }

export function QuotesSheet({ open, bid, currentId, onClose, onOpen, onDeletedCurrent }: Props) {
  const toast = useToast();
  const { armed, ask } = useConfirm();
  const [list, setList] = useState<QuoteSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [s, setS] = useState("");
  const [opening, setOpening] = useState("");

  useEffect(() => {
    if (!open) return;
    setErr(""); setS("");
    listQuotes(bid).then(setList).catch((e) => setErr(authMsg(e)));
  }, [open, bid]);

  const needle = s.trim().toLowerCase();
  const shown = (list || []).filter((q) => !needle || [q.cust?.name, q.cust?.phone, q.cust?.no, q.cust?.addr].join(" ").toLowerCase().includes(needle));

  async function open1(id: string) {
    setOpening(id);
    if (await onOpen(id)) { onClose(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else toast("That quote no longer exists");
    setOpening("");
  }
  function remove(id: string) {
    ask(id, () => {
      deleteQuote(bid, id).catch((e) => toast("Could not delete: " + authMsg(e)));
      setList((l) => (l || []).filter((q) => q.id !== id));
      if (id === currentId) onDeletedCurrent();
      toast("Quote deleted");
    });
  }

  return (
    <Sheet open={open} onClose={onClose} title="My quotes">
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
        <Input type="search" value={s} onChange={(e) => setS(e.target.value)} placeholder="Search name, phone or quote number" className="pl-10" />
      </div>
      <div className="mt-3 grid gap-2">
        {err && <p className="text-sm text-accent">Could not load quotes: {err}</p>}
        {!list && !err && <div className="flex items-center gap-3 py-4 text-sm text-mute"><Spinner /> Loading quotes…</div>}
        <AnimatePresence initial={false}>
          {shown.map((q, i) => (
            <motion.div key={q.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 10) * 0.03 } }} exit={{ opacity: 0, x: -30 }}
              className={cn("flex items-center gap-3 rounded-2xl border px-3 py-2.5", q.id === currentId ? "border-brand bg-brand-2" : "border-line")}>
              <div className="grid flex-1 text-sm text-mute">
                <b className="truncate text-[15px] text-ink">{q.cust?.name || "No name"}</b>
                <span className="truncate">{q.cust?.no} · {dmy(q.cust?.date)} · {+(q.count || 0)} pcs</span>
              </div>
              <span className="whitespace-nowrap font-display text-lg font-bold">{inr(q.total || 0)}</span>
              <Button size="sm" variant="soft" loading={opening === q.id} onClick={() => open1(q.id)}>Open</Button>
              <Button size="sm" variant="danger" onClick={() => remove(q.id)} aria-label="Delete quote">
                {armed === q.id ? "Delete?" : <Trash2 size={15} />}
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>
        {list && !shown.length && (
          <p className="py-2 text-sm text-mute">{list.length ? "No quotes match your search." : "No saved quotes yet. A quote saves as soon as you add a window or a customer name."}</p>
        )}
      </div>
    </Sheet>
  );
}
