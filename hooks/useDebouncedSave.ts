"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type SaveState = "idle" | "saving" | "saved" | "error";

/** Runs `save` once typing pauses, and tracks whether anything is still being written. */
export function useDebouncedSave(save: () => Promise<unknown> | void, delay = 800) {
  const [state, setState] = useState<SaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(save);
  latest.current = save;

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    setState("saving");
    try { await latest.current(); setState("saved"); }
    catch { setState("error"); }
  }, []);

  const schedule = useCallback(() => {
    clearTimeout(timer.current);
    setState("saving");
    timer.current = setTimeout(flush, delay);
  }, [delay, flush]);

  useEffect(() => () => clearTimeout(timer.current), []);
  return { state, schedule, flush };
}
