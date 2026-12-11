"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { LogOut, ReceiptText, Scissors, Store } from "lucide-react";
import { useBusiness } from "@/hooks/useBusiness";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/quote/", label: "Quote", icon: ReceiptText },
  { href: "/cutting/", label: "Cutting", icon: Scissors },
  { href: "/profile/", label: "Profile", icon: Store },
];

export function TopBar() {
  const path = usePathname();
  const { profile, biz, signOutNow } = useBusiness();
  return (
    <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-brand/90 pt-[env(safe-area-inset-top)] text-white backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-[max(4vw,14px)] py-2.5">
        <Link href="/quote/" className="flex min-w-0 items-center gap-2.5">
          {profile.logo
            ? <img src={profile.logo} alt="" className="h-9 max-w-[88px] rounded-lg bg-white object-contain p-0.5" />
            : <span className="grid size-9 place-items-center rounded-xl bg-white/15 font-display font-extrabold">{(profile.shopName || biz.name || "U")[0]}</span>}
          <span className="hidden truncate font-display text-lg font-bold sm:block">{profile.shopName || biz.name || "My shop"}</span>
        </Link>
        <nav className="flex items-center gap-1 rounded-2xl bg-black/10 p-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const on = path?.startsWith(href.slice(0, -1));
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined}
                className={cn("relative flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-colors", on ? "text-brand-ink" : "text-white/85 hover:text-white")}>
                {on && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-white" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <Icon size={16} className="relative" />
                <span className={cn("relative", !on && "hidden sm:inline")}>{label}</span>
              </Link>
            );
          })}
          <button onClick={signOutNow} aria-label="Sign out" title="Sign out"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-white/85 hover:bg-white/10 hover:text-white">
            <LogOut size={16} />
          </button>
        </nav>
      </div>
    </header>
  );
}
