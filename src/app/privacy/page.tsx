import type { Metadata } from "next";
import Link from "next/link";
import { getMediaAsset, getSiteSettings } from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Notice & Data Handling Policy",
  description:
    "Read how Jayant Charter collects, stores, and protects contact and itinerary details submitted through charter callback requests with staged onward consent.",
  canonicalPath: "/privacy",
  ogImage,
});

export default function PrivacyPage() {
  const settings = getSiteSettings();
  const pageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Privacy Notice & Data Handling Policy",
    description:
      "Read how Jayant Charter collects, stores, and protects contact and itinerary details submitted through charter callback requests with staged onward consent.",
    path: "/privacy",
    dateModified: "2026-12-06",
    imagePath: ogImage.path,
  });

  return (
    <div data-nav-theme="light" data-surface="light" className="surface-ivory py-16 md:py-24">
      <JsonLd data={pageLd} />
      <div className="jc-container max-w-[820px]">
        <Breadcrumbs
          surface="light"
          items={[{ label: "Home", href: "/" }, { label: "Privacy notice" }]}
        />
        <div className="mb-8 flex flex-wrap gap-2.5">
          <span className="rounded-full border border-[var(--jc-teal)] bg-[var(--jc-teal)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ivory)]">
            Privacy notice
          </span>
          <Link
            href="/terms"
            className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
          >
            Terms &amp; disclosure
          </Link>
          <Link
            href="/cancellation"
            className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
          >
            Refund &amp; cancellation
          </Link>
        </div>
        <h1 className="jc-display-hero text-[var(--jc-ink)]">Privacy notice</h1>
        <p className="mt-4 text-[14px] text-[var(--jc-muted)] tabular-nums">
          Notice version: {settings.contactNoticeVersion}
        </p>

        <div className="mt-10 space-y-8 text-[16px] leading-relaxed text-[var(--jc-muted)]">
          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              1. Who receives your inquiry
            </h2>
            <p className="mt-3">
              Inquiries submitted on this website are received directly by {settings.brandName} ({settings.legalEntity}). Your initial contact permission authorizes Jayant to reach out to you regarding the trip you submitted.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              2. Information we collect
            </h2>
            <p className="mt-3">
              We ask only for what is needed for an initial conversation: your name, a reachable international phone number, and your explicit permission to contact you. Optional itinerary fields (route, dates, passenger count, venue, aircraft preference, email, and notes) are collected only if you choose to provide them. Do not submit passport numbers, payment card details, or passenger manifests through this form.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              3. Staged permission before onward sharing
            </h2>
            <p className="mt-3">
              Your contact details are not automatically forwarded to external charter operators when you submit the form. Before sharing your information with an aviation sourcing partner or licensed carrier to obtain feasibility checks and written quotes, we identify the recipient and obtain your permission for that trip.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              4. Storage, analytics, and retention
            </h2>
            <p className="mt-3">
              Personal inquiry drafts are not stored in your browser&apos;s local storage. Non-essential advertising trackers are disabled by default. Phone numbers, email addresses, and itinerary notes are excluded from diagnostic analytics and application logs so operational telemetry remains strictly free of personally identifiable information. {settings.jurisdictionNotice}
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              5. Questions, corrections, or deletion requests
            </h2>
            <p className="mt-3">
              Every inquiry submission receives a unique reference identifier confirming receipt. As per applicable Indian privacy frameworks including the Information Technology Act, 2000 and the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, you have the right to access, update, or correct your personal information, withdraw consent for non-essential processing, or request deletion subject to statutory obligations.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              6. Grievance redressal &amp; desk contact
            </h2>
            <p className="mt-3">
              For any queries, corrections, or complaints regarding your personal data, contact {settings.founder?.name || "Jayant Olhyan"} at {settings.brandName} ({settings.localBusiness?.locality || "New Delhi"}, {settings.localBusiness?.region || "Delhi NCR"}) via our{" "}
              <Link href="/contact" className="font-medium text-[var(--jc-teal)] underline underline-offset-4">
                Contact page
              </Link>{" "}
              or{" "}
              <Link href="/inquire" className="font-medium text-[var(--jc-teal)] underline underline-offset-4">
                Inquiry Center
              </Link>{" "}
              referencing your inquiry ID. Records are retained only as long as reasonably required to coordinate your charter inquiry or comply with regulatory obligations.
            </p>
          </section>
        </div>

        <div className="mt-12 flex flex-wrap gap-3 border-t border-[var(--jc-line-light)] pt-8">
          <Link href="/inquire" className="jc-btn-teal">
            Return to inquiry form
          </Link>
          <Link href="/cancellation" className="jc-btn-outline-dark">
            Refund &amp; cancellation policy
          </Link>
        </div>
      </div>
    </div>
  );
}
