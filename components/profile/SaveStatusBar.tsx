"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CloudCheck, WifiOff } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";
import { useBusiness } from "@/hooks/useBusiness";
import { useOnline } from "@/hooks/useOnline";

export function SaveStatusBar() {
  const { saveState } = useBusiness();
  const online = useOnline();
  const status = saveState === "saving"
    ? { k: "s", icon: <Spinner className="size-4 border-2 text-brand" />, text: "Saving…" }
    : !online ? { k: "o", icon: <WifiOff size={16} />, text: "Offline · saved on phone, will sync" }
    : { k: "d", icon: <CloudCheck size={16} className="text-ok" />, text: "All changes saved" };
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-20 px-3 pb-[calc(10px+env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-3xl border border-line bg-card/90 px-4 py-3 text-sm text-mute shadow-[0_10px_40px_-12px_rgb(0_0_0/0.35)] backdrop-blur-xl">
        <AnimatePresence mode="wait">
          <motion.span key={status.k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="flex items-center gap-2">
            {status.icon}{status.text}
          </motion.span>
        </AnimatePresence>
        <Link href="/quote/" className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-4 font-semibold text-white shadow-[0_6px_18px_-6px_var(--accent)]">
          Go to quotation <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
