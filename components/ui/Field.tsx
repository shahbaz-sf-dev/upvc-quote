"use client";
import { forwardRef, useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full min-h-11 rounded-xl border border-line bg-card px-3 py-2 transition-[border-color,box-shadow] placeholder:text-mute/60 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15";

/** A label above any control. */
export function Field({ label, hint, className, children }: { label: React.ReactNode; hint?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block truncate text-[13px] font-medium text-mute">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-mute">{hint}</span>}
    </label>
  );
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...p }, ref) {
  return <input ref={ref} className={cn(control, className)} {...p} />;
});

export function TextArea({ className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "resize-y leading-relaxed", className)} {...p} />;
}

export function Select({ className, children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(control, "cursor-pointer appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9", className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235b6670' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
      {...p}>
      {children}
    </select>
  );
}

/**
 * Number input that lets you clear the box while typing (empty counts as 0)
 * and keeps the cursor steady while the value updates from outside.
 */
export function NumberInput({ value, onValue, decimals = false, className, ...p }:
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: number; onValue: (v: number) => void; decimals?: boolean }) {
  const [text, setText] = useState(String(value ?? ""));
  useEffect(() => { if (+text !== +value) setText(String(value ?? "")); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <input
      type="number"
      inputMode={decimals ? "decimal" : "numeric"}
      className={cn(control, "tabular", className)}
      value={text}
      onChange={(e) => { setText(e.target.value); onValue(e.target.value === "" ? 0 : +e.target.value); }}
      {...p}
    />
  );
}
