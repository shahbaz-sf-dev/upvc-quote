"use client";
import { motion } from "motion/react";
import { Copy, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export const credText = (user: string, pw: string, name: string) =>
  `${name}\nuPVC Quotation login\nLink: ${location.origin}/\nUsername: ${user}\nPassword: ${pw}\n(You can change the password under Business profile.)`;

/** Login details ready to copy or send on WhatsApp. */
export function CredentialsBox({ text }: { text: string }) {
  const toast = useToast();
  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="mt-4 rounded-2xl border border-brand/30 bg-brand-2 p-4">
      <pre className="whitespace-pre-wrap font-sans text-[15px]">{text}</pre>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button icon={<Copy size={16} />} onClick={() => navigator.clipboard.writeText(text).then(() => toast("Copied"), () => toast("Copy failed, select the text instead"))}>Copy login details</Button>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#25d366] px-4 font-semibold text-white"><MessageCircle size={16} /> Send on WhatsApp</a>
      </div>
    </motion.div>
  );
}
