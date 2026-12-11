"use client";
import { UserRound } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Field, Input, NumberInput } from "@/components/ui/Field";
import type { Customer } from "@/lib/types";

export function CustomerCard({ cust, onChange }: { cust: Customer; onChange: (c: Partial<Customer>) => void }) {
  return (
    <Card title="Customer" icon={<UserRound size={20} />} subtitle="Who is this quotation for?">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Customer name" className="col-span-2">
          <Input value={cust.name} onChange={(e) => onChange({ name: e.target.value })} autoComplete="off" placeholder="e.g. Mr. Sharma" />
        </Field>
        <Field label="Phone"><Input value={cust.phone} onChange={(e) => onChange({ phone: e.target.value })} inputMode="tel" /></Field>
        <Field label="Quote number"><Input value={cust.no} onChange={(e) => onChange({ no: e.target.value })} /></Field>
        <Field label="Site address" className="col-span-2"><Input value={cust.addr} onChange={(e) => onChange({ addr: e.target.value })} /></Field>
        <Field label="Date"><Input type="date" value={cust.date} onChange={(e) => onChange({ date: e.target.value })} /></Field>
        <Field label="Valid for (days)"><NumberInput value={cust.valid} onValue={(v) => onChange({ valid: v })} /></Field>
      </div>
    </Card>
  );
}
