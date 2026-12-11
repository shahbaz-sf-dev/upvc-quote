"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FolderOpen, Sparkles } from "lucide-react";
import { useBusiness } from "@/hooks/useBusiness";
import { newWindow, useQuote } from "@/hooks/useQuote";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { FullLoader } from "@/components/ui/Spinner";
import { PageHeader } from "@/components/layout/PageHeader";
import { CustomerCard } from "@/components/quote/CustomerCard";
import { WindowsSection } from "@/components/quote/WindowsSection";
import { WindowEditor } from "@/components/quote/WindowEditor";
import { TotalsCard } from "@/components/quote/TotalsCard";
import { TermsCard } from "@/components/quote/TermsCard";
import { TotalBar } from "@/components/quote/TotalBar";
import { QuotesSheet } from "@/components/quote/QuotesSheet";
import { calcTotals } from "@/lib/pricing";
import { buildQuotePdf, pdfFileName } from "@/lib/pdf";
import type { WindowItem } from "@/lib/types";

export default function QuotePage() {
  const { bid, biz, settings, profile, U } = useBusiness();
  const { q, qid, change, startNew, openQuote, takeId, sync } = useQuote();
  const toast = useToast();
  const { armed, ask } = useConfirm();

  const [editIdx, setEditIdx] = useState<number | null>(null); // -1 = new window
  const [draft, setDraft] = useState<WindowItem | null>(null);
  const [showQuotes, setShowQuotes] = useState(false);
  const [busy, setBusy] = useState<"pdf" | "share" | null>(null);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    try { setCanShare(!!navigator.canShare?.({ files: [new File(["x"], "t.pdf", { type: "application/pdf" })] })); } catch { /* not supported */ }
  }, []);

  const totals = useMemo(() => (q ? calcTotals(q.items, settings, q.disc, q.inst, q.gstPct) : null), [q, settings]);
  const closeEditor = useCallback(() => setEditIdx(null), []);

  if (!q || !totals) return <FullLoader label="Opening your quote…" />;

  /* windows */
  const openEditor = (i: number) => { setDraft(i < 0 ? newWindow(settings.products[0], takeId()) : { ...q.items[i] }); setEditIdx(i); };
  const saveWindow = (it: WindowItem) => {
    const i = editIdx!;
    change((d) => ({ ...d, items: i < 0 ? [...d.items, it] : d.items.map((x, j) => (j === i ? it : x)) }));
    setEditIdx(null);
    if (i < 0) toast(`W${q.items.length + 1} added`);
  };
  const removeWindow = (i: number) => {
    const gone = q.items[i];
    change((d) => ({ ...d, items: d.items.filter((_, j) => j !== i) }));
    setEditIdx(null);
    toast(`Removed W${i + 1}`, () => change((d) => ({ ...d, items: [...d.items.slice(0, i), gone, ...d.items.slice(i)] })));
  };
  const duplicateWindow = (i: number) => {
    change((d) => ({ ...d, items: [...d.items.slice(0, i + 1), { ...d.items[i], id: takeId() }, ...d.items.slice(i + 1)] }));
    toast(`Duplicated as W${i + 2}`);
  };

  /* pdf & share */
  const ready = () => { if (!q.items.length) { toast("Add at least one window first"); return false; } return true; };
  async function downloadPdf() {
    if (!ready()) return;
    setBusy("pdf");
    try {
      const blob = await buildQuotePdf(q!, settings, profile, biz.name);
      const url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = pdfFileName(q!); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      toast("PDF downloaded 🎉");
      import("canvas-confetti").then(({ default: confetti }) =>
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.9, x: 0.85 }, colors: ["#0e6e8c", "#ff5a36", "#ffc83d", "#cfe6ee"], disableForReducedMotion: true }));
    } catch (e) { toast("Could not build the PDF: " + ((e as Error)?.message || e)); }
    setBusy(null);
  }
  async function sharePdf() {
    if (!ready()) return;
    setBusy("share");
    let file: File;
    try { file = new File([await buildQuotePdf(q!, settings, profile, biz.name)], pdfFileName(q!), { type: "application/pdf" }); }
    catch (e) { setBusy(null); toast("Could not build the PDF: " + ((e as Error)?.message || e)); return; }
    setBusy(null);
    try { await navigator.share({ files: [file], title: pdfFileName(q!) }); }
    catch (e) { if ((e as Error)?.name !== "AbortError") toast("Could not share: " + ((e as Error)?.message || e)); }
  }

  const isNew = editIdx === -1;
  return (
    <>
      <PageHeader eyebrow="Quotation" title={q.cust.name || "New customer"} subtitle={`${q.cust.no || ""} · ${totals.cnt} pcs · ${totals.area.toFixed(1)} sq.ft`}
        actions={<>
          <Button onClick={() => setShowQuotes(true)} icon={<FolderOpen size={17} />}>My quotes</Button>
          <Button variant="soft" onClick={() => ask("new", () => { startNew(); window.scrollTo({ top: 0, behavior: "smooth" }); toast("Fresh quote started ✨"); })}
            icon={<Sparkles size={17} />}>{armed === "new" ? "Tap again" : "New quote"}</Button>
        </>} />

      <CustomerCard cust={q.cust} onChange={(p) => change((d) => ({ ...d, cust: { ...d.cust, ...p } }))} />
      <WindowsSection items={q.items} settings={settings} len={U.len} qid={qid}
        onAdd={() => openEditor(-1)} onEdit={openEditor} onDuplicate={duplicateWindow} onRemove={removeWindow} />
      <TotalsCard q={q} t={totals} onChange={(p) => change((d) => ({ ...d, ...p }))} />
      <TermsCard terms={q.terms} onChange={(terms) => change((d) => ({ ...d, terms }))} />

      <TotalBar t={totals} sync={sync} busy={busy} canShare={canShare} onPdf={downloadPdf} onShare={sharePdf} />

      <WindowEditor open={editIdx !== null} title={isNew ? "Add window" : `Edit W${(editIdx ?? 0) + 1}`} initial={draft}
        settings={settings} U={U} canDelete={!isNew}
        onClose={closeEditor} onSave={saveWindow} onDelete={() => editIdx !== null && editIdx >= 0 && removeWindow(editIdx)} />

      <QuotesSheet open={showQuotes} bid={bid} currentId={qid} onClose={() => setShowQuotes(false)} onOpen={openQuote} onDeletedCurrent={startNew} />
    </>
  );
}
