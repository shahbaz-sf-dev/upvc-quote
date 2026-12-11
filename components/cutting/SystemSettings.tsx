"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, RotateCcw, Settings2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, NumberInput } from "@/components/ui/Field";
import { useBusiness } from "@/hooks/useBusiness";
import { defaultCut } from "@/lib/defaults";
import type { CutSettings } from "@/lib/types";

const GROUPS: { title: string; fields: [keyof CutSettings, string, string][] }[] = [
  { title: "Stock & cutting", fields: [
    ["barLen", "Bar length", "Length of one profile / steel bar"],
    ["kerf", "Saw kerf", "Blade width lost per cut"],
    ["weld", "Weld allowance", "Added per end of each 45° welded piece"],
    ["steel", "Steel shorter by", "Steel = profile length minus this"],
  ] },
  { title: "Frame & mullion", fields: [
    ["frameFace", "Frame sight line", "Outer frame face width"],
    ["mullFace", "Mullion / transom", "Sight line of mullions, transoms, mid-rails"],
  ] },
  { title: "Sliding", fields: [
    ["slSashFace", "Shutter sight line", "Sliding shutter face width"],
    ["slInsert", "Track insert", "Shutter runs into the frame on each side"],
    ["slOverlap", "Interlock overlap", "Where two shutters meet"],
  ] },
  { title: "Casement & doors", fields: [
    ["csSashFace", "Sash sight line", "Casement / door sash face width"],
    ["csLap", "Sash lap", "Sash overlaps the frame on each side"],
    ["panelPct", "Door panel (%)", "Share of door glazing that is solid panel"],
  ] },
  { title: "Glass, mesh & louvers", fields: [
    ["bite", "Glass bite", "Glass edge hidden in rebate, each side"],
    ["bead", "Bead extra", "Glazing bead = glass edge + this"],
    ["meshCloth", "Mesh cloth less", "Mesh shutter size minus this"],
    ["louverPitch", "Louver pitch", "Spacing between blades"],
    ["louverBlade", "Blade less", "Blade = clear width minus this"],
  ] },
];

/** The profile-system sizes the calculator uses. Saved with the business. */
export function SystemSettings() {
  const { settings, update } = useBusiness();
  const [open, setOpen] = useState(false);
  const c = settings.cut;
  const set = (p: Partial<CutSettings>) => update((d) => ({ ...d, settings: { ...d.settings, cut: { ...d.settings.cut, ...p } } }));
  return (
    <Card className="no-print" title="Profile system sizes" icon={<Settings2 size={20} />} subtitle="All in mm. Match these to your supplier's catalogue."
      action={<Button size="sm" variant="soft" onClick={() => setOpen(!open)}
        icon={<motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={16} /></motion.span>}>{open ? "Hide" : "Adjust"}</Button>}>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-5">
              {GROUPS.map((g) => (
                <div key={g.title}>
                  <p className="mb-2 font-semibold">{g.title}</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {g.fields.map(([k, label, hint]) => (
                      <Field key={k} label={label} hint={hint}><NumberInput decimals value={c[k]} onValue={(v) => set({ [k]: v })} /></Field>
                    ))}
                  </div>
                </div>
              ))}
              <Button variant="ghost" className="justify-self-start" icon={<RotateCcw size={16} />} onClick={() => set(defaultCut())}>Reset to typical 60 mm system</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!open && <p className="text-sm text-mute">Frame {c.frameFace} · mullion {c.mullFace} · sliding shutter {c.slSashFace} · casement sash {c.csSashFace} · glass bite {c.bite} · bar {c.barLen} mm</p>}
    </Card>
  );
}
