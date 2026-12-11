"use client";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";

interface CardProps {
  title?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  subtitle?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  delay?: number;
}

/** A section card that rises into place when the page opens. */
export function Card({ title, icon, action, subtitle, className, children, delay = 0 }: CardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn("print-card mt-4 rounded-3xl border border-line bg-card p-4 shadow-soft sm:p-5", className)}
    >
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {icon && <span className="grid size-10 place-items-center rounded-2xl bg-brand-2 text-brand-ink">{icon}</span>}
            <div>
              <h2 className="text-xl font-bold leading-tight">{title}</h2>
              {subtitle && <p className="text-[13px] text-mute">{subtitle}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      {children}
    </motion.section>
  );
}
