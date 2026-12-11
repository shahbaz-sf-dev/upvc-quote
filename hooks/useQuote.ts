"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBusiness } from "./useBusiness";
import { useOnline } from "./useOnline";
import { useToast } from "@/components/ui/Toast";
import { getQuote, newQuoteId, saveLastNo, saveQuote } from "@/lib/db";
import { authMsg, today } from "@/lib/format";
import { calcTotals } from "@/lib/pricing";
import type { Customer, Product, QuoteData, WindowItem } from "@/lib/types";

const lastKey = (bid: string) => "upvc-last-" + bid;

/** Next number after the last one used, when it has the same prefix: Q-2026-007 → Q-2026-008. */
function nextNo(last: string, prefix: string) {
  const m = (last || "").match(/^(.*?)(\d+)$/);
  return m && m[1] === prefix ? m[1] + String(+m[2] + 1).padStart(m[2].length, "0") : (prefix || "Q-") + "001";
}

/** A new window based on a product. */
export function newWindow(p: Product | undefined, id: number): WindowItem {
  const prod = p || { id: "", name: "Window", draw: "sliding", n: 2, rate: 500 } as Product;
  return { id, pid: prod.id, pname: prod.name, draw: prod.draw, loc: "", n: prod.n, w: 1200, h: 1200, top: 0, qty: 1, glass: 0, col: 0, mesh: false, grill: false, rate: prod.rate, note: "" };
}

/** Everything about the quote being edited: loading, starting new, changing and autosaving. */
export function useQuote() {
  const { bid, biz, settings, setLastNo } = useBusiness();
  const toast = useToast();
  const online = useOnline();
  const [q, setQ] = useState<QuoteData | null>(null);
  const [qid, setQid] = useState("");
  const [created, setCreated] = useState(false);
  const [pending, setPending] = useState(0);

  // Refs mirror state so the delayed save always writes the latest values
  const qRef = useRef(q), qidRef = useRef(qid), createdRef = useRef(created), lastNoRef = useRef(biz.lastNo || "");
  qRef.current = q; qidRef.current = qid; createdRef.current = created;
  const settingsRef = useRef(settings); settingsRef.current = settings;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dirty = useRef(false);
  const nextId = useRef(1);

  const track = useCallback((p: Promise<unknown>) => {
    setPending((n) => n + 1);
    p.catch((e) => toast("Could not save: " + authMsg(e))).finally(() => setPending((n) => n - 1));
  }, [toast]);

  /** Writes the quote now (not awaited, so it also works offline). */
  const persist = useCallback(() => {
    clearTimeout(timer.current);
    const cur = qRef.current, id = qidRef.current;
    if (!dirty.current || !cur || !id || (!cur.items.length && !cur.cust.name)) return;
    dirty.current = false;
    const t = calcTotals(cur.items, settingsRef.current, cur.disc, cur.inst, cur.gstPct);
    const isNew = !createdRef.current;
    if (isNew) {
      createdRef.current = true; setCreated(true);
      if (cur.cust.no && cur.cust.no !== lastNoRef.current) {
        lastNoRef.current = cur.cust.no; setLastNo(cur.cust.no); track(saveLastNo(bid, cur.cust.no));
      }
    }
    track(saveQuote(bid, id, { ...cur, total: t.grand, area: +t.area.toFixed(2), count: t.cnt }, isNew));
  }, [bid, setLastNo, track]);

  /** Change the quote; it saves itself a moment later. */
  const change = useCallback((fn: (d: QuoteData) => QuoteData) => {
    setQ((d) => (d ? fn(d) : d));
    dirty.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(persist, 900);
  }, [persist]);

  const remember = (id: string) => { try { localStorage.setItem(lastKey(bid), id); } catch { /* private mode */ } };

  const startNew = useCallback(() => {
    persist();
    const s = settingsRef.current, id = newQuoteId(bid);
    setQid(id); setCreated(false); createdRef.current = false; nextId.current = 1;
    setQ((old) => ({
      cust: { name: "", phone: "", addr: "", no: nextNo(lastNoRef.current, s.prefix), date: today(), valid: old?.cust.valid || 15 },
      items: [], disc: 0, inst: 0, gstPct: s.gstPct, terms: s.terms,
    }));
    remember(id);
  }, [bid, persist]); // eslint-disable-line react-hooks/exhaustive-deps

  const openQuote = useCallback(async (id: string) => {
    persist();
    const d = await getQuote(bid, id);
    if (!d) return false;
    const s = settingsRef.current;
    const items = (d.items || []) as WindowItem[];
    nextId.current = items.reduce((m, it) => Math.max(m, (it.id || 0) + 1), 1);
    setQ({
      cust: { name: "", phone: "", addr: "", no: "", date: today(), valid: 15, ...(d.cust as Partial<Customer>) },
      items, disc: d.disc || 0, inst: d.inst || 0, gstPct: d.gstPct ?? s.gstPct, terms: d.terms ?? s.terms,
    });
    setQid(id); setCreated(true); createdRef.current = true;
    remember(id);
    return true;
  }, [bid, persist]); // eslint-disable-line react-hooks/exhaustive-deps

  // On first load, reopen the quote you were last working on
  useEffect(() => {
    let last: string | null = null;
    try { last = localStorage.getItem(lastKey(bid)); } catch { /* private mode */ }
    (last ? openQuote(last).catch(() => false) : Promise.resolve(false)).then((ok) => { if (!ok) startNew(); });
    return () => persist();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const takeId = () => nextId.current++;
  const sync = pending ? (online ? "Saving…" : "Offline · saved on phone, will sync") : created ? "Saved" : "";

  return { q, qid, change, startNew, openQuote, takeId, sync };
}
