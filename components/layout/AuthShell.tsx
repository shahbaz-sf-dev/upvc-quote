"use client";
import { motion } from "motion/react";

/** The sign-in screens: a brand backdrop with drifting window shapes behind a card. */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section className="relative grid min-h-dvh place-items-center overflow-hidden bg-brand p-6">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {[
          { l: "8%", t: "12%", s: 90, d: 0 }, { l: "78%", t: "8%", s: 130, d: 1.2 },
          { l: "70%", t: "72%", s: 100, d: 0.6 }, { l: "4%", t: "70%", s: 120, d: 1.8 },
        ].map((b, i) => (
          <motion.div key={i} className="absolute rounded-2xl border-[6px] border-white/15"
            style={{ left: b.l, top: b.t, width: b.s, height: b.s * 1.1 }}
            animate={{ y: [0, -14, 0], rotate: [0, 4, 0] }} transition={{ duration: 6, delay: b.d, repeat: Infinity, ease: "easeInOut" }}>
            <div className="absolute inset-y-2 left-1/2 w-[6px] -translate-x-1/2 bg-white/15" />
          </motion.div>
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="relative w-full max-w-[410px] rounded-[30px] bg-card p-6 shadow-2xl sm:p-7"
      >
        <div className="mb-5 flex items-center gap-3">
          <img src="/icon.svg" alt="" className="size-12 rounded-2xl" />
          <div>
            <h1 className="text-[26px] font-extrabold leading-tight">{title}</h1>
            <p className="text-sm text-mute">{subtitle}</p>
          </div>
        </div>
        {children}
        {footer && <div className="mt-5 text-[13px] text-mute">{footer}</div>}
      </motion.div>
    </section>
  );
}
