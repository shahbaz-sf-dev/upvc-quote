"use client";
import { motion } from "motion/react";

/** Friendly dashed box with a gently bobbing illustration. */
export function EmptyState({ icon, title, children }: { icon: React.ReactNode; title: string; children?: React.ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 rounded-3xl border-2 border-dashed border-line px-6 py-10 text-center">
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        className="grid size-16 place-items-center rounded-3xl bg-brand-2 text-brand-ink">
        {icon}
      </motion.div>
      <p className="mt-1 font-display text-lg font-bold">{title}</p>
      {children && <div className="max-w-sm text-sm text-mute">{children}</div>}
    </div>
  );
}
