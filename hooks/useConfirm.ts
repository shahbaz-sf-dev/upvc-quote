"use client";
import { useEffect, useRef, useState } from "react";

/** "Tap again to confirm": the first tap arms a key for 3 seconds, the second runs the action. */
export function useConfirm<K = string>() {
  const [armed, setArmed] = useState<K | null>(null);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return {
    armed,
    ask(key: K, run: () => void) {
      clearTimeout(t.current);
      if (armed === key) { setArmed(null); run(); return; }
      setArmed(key);
      t.current = setTimeout(() => setArmed(null), 3000);
    },
  };
}
