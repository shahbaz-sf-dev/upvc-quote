"use client";
import { useEffect, useState } from "react";
import { FolderOpen } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Field, Select } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { listQuotes } from "@/lib/db";
import { authMsg, dmy } from "@/lib/format";
import type { QuoteSummary } from "@/lib/types";

/** Pick a saved quote; every window in it goes into one combined cutting list. */
export function QuoteSource({ bid, value, onPick }: { bid: string; value: string; onPick: (q: QuoteSummary | null) => void }) {
  const [list, setList] = useState<QuoteSummary[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { listQuotes(bid).then(setList).catch((e) => setErr(authMsg(e))); }, [bid]);
  useEffect(() => { if (list) onPick(list.find((q) => q.id === value) || null); }, [list, value]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Card title="From a saved quote" icon={<FolderOpen size={20} />} subtitle="One cutting list and bar plan for the whole job" className="no-print">
      {err && <p className="text-sm text-accent">Could not load quotes: {err}</p>}
      {!list && !err && <div className="flex items-center gap-3 text-sm text-mute"><Spinner /> Loading quotes…</div>}
      {list && (
        <Field label="Quote">
          <Select value={value} onChange={(e) => onPick(list.find((q) => q.id === e.target.value) || null)}>
            <option value="">Choose a quote…</option>
            {list.filter((q) => q.items?.length).map((q) => (
              <option key={q.id} value={q.id}>{q.cust?.no} · {q.cust?.name || "No name"} · {dmy(q.cust?.date)} · {q.items!.length} window(s)</option>
            ))}
          </Select>
        </Field>
      )}
    </Card>
  );
}
