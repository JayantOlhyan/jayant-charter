import { BrandLogo } from "@/components/brand/BrandLogo";

/**
 * Calm Server Component loading boundary for the dynamic Admin Fleet CMS route,
 * matching DESIGN.md tokens and respecting prefers-reduced-motion.
 */
export default function Loading() {
  return (
    <section
      role="status"
      aria-live="polite"
      data-nav-theme="light"
      data-surface="light"
      className="surface-ivory flex min-h-[60svh] items-center justify-center py-20 text-[var(--jc-ink)]"
    >
      <div className="jc-container flex max-w-[420px] flex-col items-center text-center">
        <BrandLogo
          variant="monogram"
          tone="on-light"
          priority
          decorative
          className="h-[34px] w-auto opacity-85"
        />
        <div
          aria-hidden="true"
          className="mt-6 h-[2px] w-32 overflow-hidden rounded-full bg-[var(--jc-line-light)]"
        >
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[var(--jc-teal)] motion-reduce:w-full motion-reduce:animate-none" />
        </div>
        <p className="mt-4 m-0 text-[13.5px] font-medium text-[var(--jc-muted)]">
          Loading Fleet CMS…
        </p>
      </div>
    </section>
  );
}
