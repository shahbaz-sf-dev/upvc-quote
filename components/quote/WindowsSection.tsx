"use client";
import { AnimatePresence } from "motion/react";
import { AppWindow, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { WindowCard } from "./WindowCard";
import { calcItem } from "@/lib/pricing";
import type { Settings, WindowItem } from "@/lib/types";

interface Props {
  items: WindowItem[]; settings: Settings; len: (mm: number) => string; qid: string;
  onAdd: () => void; onEdit: (i: number) => void; onDuplicate: (i: number) => void; onRemove: (i: number) => void;
}

export function WindowsSection({ items, settings, len, qid, onAdd, onEdit, onDuplicate, onRemove }: Props) {
  return (
    <Card title="Windows & doors" icon={<AppWindow size={20} />} subtitle={items.length ? `${items.length} opening${items.length > 1 ? "s" : ""} measured` : "Measure each opening"} delay={0.05}
      action={<Button variant="accent" onClick={onAdd} icon={<Plus size={18} />}>Add window</Button>}>
      {items.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-4">
          <AnimatePresence mode="popLayout">
            {items.map((it, i) => (
              <WindowCard key={it.id} it={it} index={i} calc={calcItem(it, settings)} len={len}
                cutHref={`/cutting/?q=${qid}&w=${i}`}
                onEdit={() => onEdit(i)} onDuplicate={() => onDuplicate(i)} onRemove={() => onRemove(i)} />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <EmptyState icon={<AppWindow size={30} />} title="No windows yet">
          Tap <b>Add window</b> to measure the first opening. You'll see a live sketch as you type.
        </EmptyState>
      )}
    </Card>
  );
}
