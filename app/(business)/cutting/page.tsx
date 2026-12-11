"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ListChecks, Printer, Scissors } from "lucide-react";
import { useBusiness } from "@/hooks/useBusiness";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Controls";
import { EmptyState } from "@/components/ui/EmptyState";
import { SingleWindowForm, type SingleSpec } from "@/components/cutting/SingleWindowForm";
import { QuoteSource } from "@/components/cutting/QuoteSource";
import { SystemSettings } from "@/components/cutting/SystemSettings";
import { MaterialSummary } from "@/components/cutting/MaterialSummary";
import { WindowCutCard } from "@/components/cutting/WindowCutCard";
import { BarPlanCard } from "@/components/cutting/BarPlanCard";
import { CutTable } from "@/components/cutting/CutTable";
import { cutWindow, mergeLines } from "@/lib/cutting";
import { planBars } from "@/lib/optimizer";
import { DRAW } from "@/lib/defaults";
import type { QuoteSummary } from "@/lib/types";

type Mode = "single" | "quote";

export default function CuttingPage() {
  const { bid, settings, U } = useBusiness();
  const [mode, setMode] = useState<Mode>("single");
  const [spec, setSpec] = useState<SingleSpec>({ draw: "sliding", n: 2, w: 1200, h: 1200, top: 0, mesh: false, qty: 1 });
  const [qid, setQid] = useState("");
  const [quote, setQuote] = useState<QuoteSummary | null>(null);
  const [onlyW, setOnlyW] = useState<number | null>(null);

  // Opened from a window card on the quote page: /cutting/?q=<quote>&w=<window index>
  useEffect(() => {
    const p = new URLSearchParams(location.search), q = p.get("q"), w = p.get("w");
    if (q) { setMode("quote"); setQid(q); if (w !== null) setOnlyW(+w); }
  }, []);

  const windows = useMemo(() => {
    if (mode === "single") return [{ title: "Your window", sub: DRAW[spec.draw], item: spec, qty: spec.qty }];
    const items = quote?.items || [];
    return items
      .map((it, i) => ({ i, it }))
      .filter(({ i }) => onlyW === null || i === onlyW)
      .map(({ i, it }) => ({ title: `W${i + 1} · ${it.loc || "Untitled"}`, sub: `${it.pname} · ${it.n} panel(s) · qty ${it.qty}`, item: it, qty: +it.qty || 1 }));
  }, [mode, spec, quote, onlyW]);

  const results = useMemo(() => windows.map((w) => ({ ...w, cut: cutWindow(w.item, settings.cut) })), [windows, settings.cut]);
  const merged = useMemo(() => mergeLines(results.map((r) => ({ lines: r.cut.lines, qty: r.qty }))), [results]);
  const plans = useMemo(() => planBars(merged, settings.cut.barLen, settings.cut.kerf), [merged, settings.cut.barLen, settings.cut.kerf]);
  const inches = settings.unit === "in";
  const pieces = windows.reduce((s, w) => s + w.qty, 0);

  return (
    <>
      <PageHeader eyebrow="Workshop" title="Cutting sizes"
        subtitle="Frame, shutter, glass, mesh and panel sizes, plus how many bars to order"
        actions={<Button variant="primary" icon={<Printer size={17} />} onClick={() => window.print()} disabled={!merged.length}>Print sheet</Button>} />

      <div className="hidden print:block print:mt-2">
        <p className="text-sm">{mode === "quote" && quote ? `Quote ${quote.cust?.no} · ${quote.cust?.name || ""}` : "Single window"} · {pieces} pcs</p>
      </div>

      <div className="no-print mt-5">
        <Segmented<Mode> id="cut-mode" value={mode} onChange={(m) => { setMode(m); setOnlyW(null); }}
          options={[{ value: "single", label: "Quick calculator" }, { value: "quote", label: "From a saved quote" }]} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={mode} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          {mode === "single"
            ? <SingleWindowForm spec={spec} onChange={setSpec} U={U} />
            : <QuoteSource bid={bid} value={qid} onPick={(q) => { setQuote(q); setQid(q?.id || ""); if (q?.id !== qid) setOnlyW(null); }} />}
        </motion.div>
      </AnimatePresence>

      {onlyW !== null && quote && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="no-print mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-2 px-4 py-2.5 text-sm text-brand-ink">
          Showing W{onlyW + 1} only.
          <Button size="sm" variant="outline" onClick={() => setOnlyW(null)}>Show the whole quote</Button>
        </motion.div>
      )}

      <SystemSettings />

      {!merged.length ? (
        <div className="mt-4">
          <EmptyState icon={<Scissors size={30} />} title={mode === "quote" ? "Pick a quote to start" : "Enter a window size"}>
            Cutting sizes for frames, shutters, glass, mesh and panels appear here.
          </EmptyState>
        </div>
      ) : (
        <>
          <MaterialSummary lines={merged} plans={plans} />

          {(results.length > 1 || pieces > 1) && (
            <Card title="Total cutting list" icon={<ListChecks size={20} />} subtitle={`All ${pieces} piece(s) together, with quantities multiplied out`}>
              <CutTable lines={merged} inches={inches} />
            </Card>
          )}

          {results.map((r, i) => (
            <WindowCutCard key={r.title + i} title={r.title} subtitle={`${r.sub} · sizes for one piece`} item={r.item}
              lines={r.cut.lines} warnings={r.cut.warnings} len={U.len} inches={inches} delay={Math.min(i, 6) * 0.04} />
          ))}

          <BarPlanCard plans={plans} barLen={settings.cut.barLen} />
          <p className="mt-4 text-center text-xs text-mute">
            Sizes follow the profile system sizes above. Check one window against your supplier's catalogue before cutting a whole job.
          </p>
        </>
      )}
    </>
  );
}
