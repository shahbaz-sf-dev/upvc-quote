"use client";
import { ScrollText } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Field, TextArea } from "@/components/ui/Field";

export function TermsCard({ terms, onChange }: { terms: string; onChange: (t: string) => void }) {
  return (
    <Card title="Terms & conditions" icon={<ScrollText size={20} />} delay={0.15}>
      <Field label="For this quote only. Change the default in Business profile.">
        <TextArea rows={6} value={terms} onChange={(e) => onChange(e.target.value)} />
      </Field>
    </Card>
  );
}
