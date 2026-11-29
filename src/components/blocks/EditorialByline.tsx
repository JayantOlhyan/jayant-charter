import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import type { SiteSettings } from "@/content/schemas";

interface EditorialBylineProps {
  settings: SiteSettings;
  reviewedAt: string;
  sourceNote?: string;
}

/**
 * E-E-A-T editorial attribution bar rendered on guide pages.
 * Displays authentic founder identity, verification scope, and last genuine review date
 * matching Schema.org dateModified without fabricated portraits or invented metrics.
 */
export function EditorialByline({
  settings,
  reviewedAt,
  sourceNote,
}: EditorialBylineProps) {
  const founderName = settings.founder?.name || "Jayant Olhyan";
  const founderRole = settings.founder?.role || "Founder, Jayant Charter";

  return (
    <aside
      aria-label="Editorial review and author attribution"
      className="jc-editorial-card mt-12 flex flex-col gap-5 border border-[var(--jc-line-light)] p-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-brand-navy)] p-2"
        >
          <BrandLogo
            variant="monogram"
            tone="on-dark"
            decorative
            className="h-full w-full"
          />
        </span>
        <div>
          <p className="m-0 text-[15px] font-semibold text-[var(--jc-ink)]">
            Reviewed by {founderName}
          </p>
          <p className="mt-0.5 m-0 text-[13.5px] text-[var(--jc-muted)]">
            {founderRole}. {sourceNote || "Operational notes cross-checked against civil aviation authority and airport FBO guidelines."}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[13px]">
            <Link
              href="/about"
              className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
            >
              About the founder desk
            </Link>
            <Link
              href="/glossary"
              className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
            >
              Aviation glossary
            </Link>
            {settings.channels.linkedinUrl && (
              <a
                href={settings.channels.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
              >
                LinkedIn profile
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="shrink-0 border-t border-[var(--jc-line-light)] pt-3 text-[13px] text-[var(--jc-muted)] sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0 sm:text-right">
        <span className="block text-[12px]">Last verified</span>
        <time dateTime={reviewedAt} className="font-semibold text-[var(--jc-ink)] tabular-nums">
          {reviewedAt}
        </time>
      </div>
    </aside>
  );
}
