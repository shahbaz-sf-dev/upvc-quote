import { cn } from "@/lib/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-5 animate-spin rounded-full border-[3px] border-current border-r-transparent", className)}
    />
  );
}

/** Full-screen loader with a little animated window while the app checks the sign-in. */
export function FullLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="fixed inset-0 z-50 grid place-content-center justify-items-center gap-4 bg-bg text-mute">
      <svg viewBox="0 0 64 64" className="size-16 text-brand">
        <rect x="6" y="6" width="52" height="52" rx="6" fill="currentColor" />
        <rect x="12" y="12" width="40" height="40" fill="#fff" />
        <rect x="15" y="15" width="16" height="34" fill="var(--glass)">
          <animate attributeName="x" values="15;33;15" dur="1.6s" repeatCount="indefinite" />
        </rect>
        <rect x="33" y="15" width="16" height="34" fill="var(--glass)" opacity=".7" />
      </svg>
      <span className="text-sm">{label}</span>
    </div>
  );
}
