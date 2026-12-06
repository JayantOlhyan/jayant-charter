import type { Metadata } from "next";
import Link from "next/link";
import {
  getCharterCatalog,
  getFaqsByScope,
  getMediaAsset,
  getSiteSettings,
  getUnifiedAircraftPreferenceOptions,
} from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProgressiveInquiryForm } from "@/features/inquiry/ProgressiveInquiryForm";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Contact the 24/7 Charter Desk & Team",
  description:
    "Reach our 24/7 private charter desk, membership advisors, and safety compliance team in New Delhi for bespoke jet, helicopter, and airliner quotes.",
  canonicalPath: "/contact",
  ogImage,
});

export default function ContactPage() {
  const settings = getSiteSettings();
  const catalog = getCharterCatalog();
  const aircraftList = getUnifiedAircraftPreferenceOptions();
  const contactFaqs = getFaqsByScope("contact");

  const pageLd = buildWebPageJsonLd({
    type: "ContactPage",
    name: "Contact the 24/7 Charter Desk & Team",
    description:
      "Reach our 24/7 private charter desk, membership advisors, and safety compliance team in New Delhi for bespoke jet, helicopter, and airliner quotes.",
    path: "/contact",
    dateModified: "2026-12-06",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  return (
    <div>
      <JsonLd data={pageLd} />

      {/* Dark Hero */}
      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="surface-dark py-16 md:py-24"
      >
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)]">
                Contact · New Delhi Charter Desk
              </p>
              <h1 className="jc-display-hero mt-2 m-0 text-[var(--jc-ivory)]">
                Any questions? We have got you.
              </h1>
              <p
                data-speakable="true"
                className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]"
              >
                Whether you are arranging an urgent helicopter or private jet charter, requesting an invitation to Jayant Privé membership, discussing operator partnerships, or reporting a safety matter, our team responds directly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <a href="#send-message" className="jc-btn-gold">
                Send a message
              </a>
              <Link href="/inquire" className="jc-btn-outline-light">
                Open Charter Inquiry Center
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Departments, Support Hours, New Delhi Desk & Safety Compliance */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container space-y-14">
          <div>
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Departments
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Reach the right desk.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {catalog.contactDepartments.map((dept) => (
                <article
                  key={dept.title}
                  className="jc-editorial-card border border-[var(--jc-line-light)] p-7"
                >
                  <h3 className="font-serif text-[23px] text-[var(--jc-ink)]">
                    {dept.title}
                  </h3>
                  <p className="mt-2.5 m-0 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                    {dept.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 border-t border-[var(--jc-line-light)] pt-12 lg:grid-cols-3">
            <div className="jc-editorial-card border border-[var(--jc-line-light)] p-7">
              <h2 className="font-serif text-[24px] text-[var(--jc-ink)]">
                Support hours
              </h2>
              <dl className="mt-4 space-y-3.5 text-[14.5px]">
                {catalog.supportHours.map((item) => (
                  <div key={item.label}>
                    <dt className="font-semibold text-[var(--jc-ink)]">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 m-0 text-[var(--jc-muted)]">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="jc-editorial-card border border-[var(--jc-line-light)] p-7">
              <h2 className="font-serif text-[24px] text-[var(--jc-ink)]">
                Operating desk: New Delhi
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                {settings.localBusiness
                  ? `${settings.localBusiness.locality}, ${settings.localBusiness.region} (${settings.timezone}).`
                  : `New Delhi, Delhi NCR (${settings.timezone}).`}
              </p>
              {settings.channels.email || settings.channels.phone ? (
                <ul className="mt-4 list-none space-y-2 p-0 text-[14.5px]">
                  {settings.channels.phone && (
                    <li>
                      <a
                        href={`tel:${settings.channels.phone}`}
                        className="font-medium text-[var(--jc-teal)] underline underline-offset-4 tabular-nums"
                      >
                        {settings.channels.phone}
                      </a>
                    </li>
                  )}
                  {settings.channels.email && (
                    <li>
                      <a
                        href={`mailto:${settings.channels.email}`}
                        className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
                      >
                        {settings.channels.email}
                      </a>
                    </li>
                  )}
                </ul>
              ) : (
                <p className="mt-4 rounded-[6px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-3.5 py-2.5 text-[13px] leading-relaxed text-[var(--jc-muted)]">
                  Preview environment: direct email and WhatsApp lines publish here upon live channel activation. Use the message form below to reach {settings.founder?.name || "Jayant"} directly.
                </p>
              )}
            </div>

            <div className="jc-editorial-card border border-[var(--jc-line-light)] p-7">
              <h2 className="font-serif text-[24px] text-[var(--jc-ink)]">
                Safety &amp; security concerns
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                Operational or safety matters are reviewed directly by Jayant Charter and the respective licensed air carrier safety compliance officer. Mark urgent safety or operational notices clearly in your message subject below.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-[13.5px]">
                <Link
                  href="/faq"
                  className="font-semibold text-[var(--jc-ink)] underline underline-offset-4"
                >
                  Charter FAQs
                </Link>
                <Link
                  href="/cancellation"
                  className="font-semibold text-[var(--jc-ink)] underline underline-offset-4"
                >
                  Refund &amp; cancellation
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Message & Charter Inquiry Form */}
      <section
        id="send-message"
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container max-w-[920px]">
          <div className="mb-8">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Send a message
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Tell us where you need to be.
            </h2>
            <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
              Share your name, phone number, and contact permission, and optionally include your route, dates, or inquiry message.
            </p>
          </div>

          <ProgressiveInquiryForm
            settings={settings}
            aircraftOptions={aircraftList}
            entryPage="/contact"
          />
        </div>
      </section>

      {/* Pre-Call Questions & E-E-A-T Attribution */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory py-16 md:py-24"
      >
        <div className="jc-container space-y-12">
          <FaqBlock
            items={contactFaqs}
            heading="Before you contact the charter desk."
            intro="How direct founder contact works, staged privacy permission, same-day flight assessments, and passenger ID rules."
          />
          <EditorialByline
            settings={settings}
            reviewedAt="2026-12-06"
            sourceNote="Founder desk contact flow, permissioned operator handoff, and 24/7 dispatch coverage reviewed for 2026-27."
          />
        </div>
      </section>
    </div>
  );
}
