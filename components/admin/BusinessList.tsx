"use client";
import { useState } from "react";
import { Search, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import type { AdminBusiness } from "@/lib/db";
import { BusinessRow } from "./BusinessRow";

interface Props { list: AdminBusiness[] | null; err: string; onChanged: (b: AdminBusiness) => void; onCred: (t: string) => void }

export function BusinessList({ list, err, onChanged, onCred }: Props) {
  const [s, setS] = useState("");
  const needle = s.trim().toLowerCase();
  const shown = (list || []).filter((b) => !needle || [b.name, b.username, b.contact, b.phone].join(" ").toLowerCase().includes(needle));
  return (
    <Card title="All businesses" icon={<Users size={20} />} delay={0.05}
      action={
        <div className="relative w-full max-w-[280px]">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
          <Input type="search" value={s} onChange={(e) => setS(e.target.value)} placeholder="Search" className="pl-10" />
        </div>
      }>
      {err && <p className="text-sm text-accent">Could not load businesses: {err}</p>}
      {!list && !err && <div className="flex items-center gap-3 text-sm text-mute"><Spinner /> Loading businesses…</div>}
      <div className="grid gap-2.5">
        {shown.map((b) => <BusinessRow key={b.id} b={b} onChanged={onChanged} onCred={onCred} />)}
      </div>
      {list && !shown.length && <p className="text-sm text-mute">{list.length ? "No match." : "No businesses yet. Onboard the first one above."}</p>}
    </Card>
  );
}
