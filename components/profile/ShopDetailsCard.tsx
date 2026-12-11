"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ImagePlus, Store, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, TextArea } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { useBusiness } from "@/hooks/useBusiness";
import { readLogo } from "@/lib/logo";
import type { Profile } from "@/lib/types";

export function ShopDetailsCard() {
  const { profile, update } = useBusiness();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const set = (p: Partial<Profile>) => update((d) => ({ ...d, profile: { ...d.profile, ...p } }));

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setLoading(true);
    try { const { data, w, h } = await readLogo(f); set({ logo: data, logoW: w, logoH: h }); toast("Logo updated"); }
    catch (err) { toast((err as Error).message); }
    setLoading(false);
  }

  const text = (label: string, key: keyof Profile, props: React.InputHTMLAttributes<HTMLInputElement> = {}, full = false) => (
    <Field label={label} className={full ? "col-span-2" : ""}>
      <Input value={String(profile[key] ?? "")} onChange={(e) => set({ [key]: e.target.value })} {...props} />
    </Field>
  );

  return (
    <Card title="Shop details" icon={<Store size={20} />} subtitle="Shown at the top of every quotation PDF">
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative grid h-24 w-44 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-white text-[13px] text-[#5b6670]">
          <AnimatePresence mode="wait">
            {loading ? <Spinner key="s" className="text-brand" />
              : profile.logo ? <motion.img key={profile.logo.slice(-20)} src={profile.logo} alt="Logo" className="max-h-full max-w-full object-contain" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} />
              : <span key="n">No logo</span>}
          </AnimatePresence>
        </div>
        <div className="grid gap-2">
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand-2 px-4 font-semibold text-brand-ink transition hover:brightness-95">
            <ImagePlus size={17} /> Upload logo
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={upload} />
          </label>
          {profile.logo && <Button variant="danger" size="sm" icon={<Trash2 size={15} />} onClick={() => set({ logo: "", logoW: 0, logoH: 0 })}>Remove</Button>}
        </div>
      </div>
      <p className="mt-2 text-[13px] text-mute">PNG or JPG. A wide logo on a white or transparent background looks best.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {text("Shop / company name", "shopName", {}, true)}
        {text("Tagline (optional)", "tagline", { placeholder: "e.g. uPVC windows & doors since 2015" }, true)}
        <Field label="Address" className="col-span-2"><TextArea rows={2} value={profile.addr} onChange={(e) => set({ addr: e.target.value })} /></Field>
        {text("Phone", "phone", { inputMode: "tel" })}
        {text("Email", "email", { inputMode: "email" })}
        {text("GST number", "gst", { autoCapitalize: "characters" }, true)}
      </div>
    </Card>
  );
}
