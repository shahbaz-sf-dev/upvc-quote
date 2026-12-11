"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Undo2 } from "lucide-react";

type ToastFn = (msg: string, undo?: () => void) => void;
const Ctx = createContext<ToastFn>(() => {});
export const useToast = () => useContext(Ctx);

/** One toast at a time, with an optional Undo button. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [t, setT] = useState<{ id: number; msg: string; undo?: () => void } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback<ToastFn>((msg, undo) => {
    clearTimeout(timer.current);
    setT({ id: Date.now(), msg, undo });
    timer.current = setTimeout(() => setT(null), 4500);
  }, []);

  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[60] flex justify-center px-4" aria-live="polite">
        <AnimatePresence>
          {t && (
            <motion.div
              key={t.id}
              initial={{ y: 24, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 12, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
              className="pointer-events-auto flex max-w-[92vw] items-center gap-3 rounded-2xl bg-[#12181d] px-4 py-2.5 text-sm text-white shadow-xl"
            >
              <span>{t.msg}</span>
              {t.undo && (
                <button className="flex min-h-8 cursor-pointer items-center gap-1 font-semibold text-[#ffb19d]"
                  onClick={() => { t.undo?.(); setT(null); }}>
                  <Undo2 size={15} /> Undo
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
