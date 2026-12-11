"use client";
import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { Spinner } from "./Spinner";

type Variant = "primary" | "accent" | "soft" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-white shadow-[0_6px_16px_-6px_var(--brand)] hover:brightness-110",
  accent: "bg-accent text-white shadow-[0_6px_18px_-6px_var(--accent)] hover:brightness-110",
  soft: "bg-brand-2 text-brand-ink hover:brightness-95",
  outline: "border border-line bg-card text-ink hover:border-brand/50 hover:bg-card-2",
  ghost: "text-ink hover:bg-ink/5",
  danger: "bg-accent-2 text-accent hover:brightness-95",
};
const SIZES: Record<Size, string> = {
  sm: "h-9 px-3 text-sm gap-1.5 rounded-xl",
  md: "h-11 px-4 gap-2 rounded-xl",
  lg: "h-13 px-6 text-[17px] gap-2 rounded-2xl",
  icon: "size-11 rounded-xl",
};

export interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "outline", size = "md", loading, icon, className, children, disabled, type = "button", ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap font-semibold transition-[filter,background-color,border-color] disabled:cursor-not-allowed disabled:opacity-55",
        VARIANTS[variant], SIZES[size], className,
      )}
      {...rest}
    >
      <span className={cn("inline-flex items-center gap-[inherit]", loading && "invisible")}>
        {icon}
        {children}
      </span>
      {loading && <Spinner className="absolute size-5" />}
    </motion.button>
  );
});
