"use client";
import { motion } from "motion/react";
import { CloudCheck, FileDown, Share2, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { inr } from "@/lib/format";
import type { Totals } from "@/lib/pricing";

interface Props { t: Totals; sync: string; busy: "pdf" | "share" | null; canShare: boolean; onPdf: () => void; onShare: () => void }

/** Sticky bar with the running total and the PDF / Share buttons. */
export function TotalBar({ t, sync, busy, canShare, onPdf, onShare }: Props) {
  return (
    <motion.div initial={{ y: 80 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30, delay: 0.2 }}
      className="no-print fixed inset-x-0 bottom-0 z-20 px-3 pb-[calc(10px+env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-3xl border border-line bg-card/90 px-4 py-3 shadow-[0_10px_40px_-12px_rgb(0_0_0/0.35)] backdrop-blur-xl">
        <div className="min-w-0">
          <b className="block font-display text-2xl leading-tight"><AnimatedNumber value={t.grand} format={inr} /></b>
          <small className="block truncate text-[13px] text-mute">{t.cnt} pcs · {t.area.toFixed(1)} sq.ft</small>
          {sync && (
            <small className="flex items-center gap-1 text-xs text-mute">
              {sync.startsWith("Offline") ? <WifiOff size={12} /> : sync === "Saved" ? <CloudCheck size={12} className="text-ok" /> : null}{sync}
            </small>
          )}
        </div>
        <div className="flex gap-2">
          {canShare && <Button onClick={onShare} loading={busy === "share"} icon={<Share2 size={17} />}>Share</Button>}
          <Button variant="accent" onClick={onPdf} loading={busy === "pdf"} icon={<FileDown size={17} />}>PDF</Button>
        </div>
      </div>
    </motion.div>
  );
}
