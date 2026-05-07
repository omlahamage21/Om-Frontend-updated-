/**
 * Lightweight route transition UI (keeps lazy chunk loads feeling responsive).
 */
export default function RouteFallback() {
  return (
    <div
      className="flex min-h-[40vh] w-full flex-col items-center justify-center gap-3 px-4 py-16 text-muted-foreground"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div
        className="h-9 w-9 rounded-full border-2 border-primary/25 border-t-primary animate-spin"
        aria-hidden
      />
      <p className="text-sm font-medium text-foreground/80">Loading…</p>
    </div>
  );
}
