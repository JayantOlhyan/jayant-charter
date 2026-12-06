"use client";

import { FileCheck2, ShieldAlert } from "lucide-react";
import type { FleetAircraftRecord } from "@/content/schemas";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

interface DgcaVerificationDrawerProps {
  aircraft: FleetAircraftRecord;
}

function VerificationBody({ aircraft }: { aircraft: FleetAircraftRecord }) {
  const op = aircraft.operatorDisclosure;
  const activeTails = op.tails.filter((t) => t.activeForQuote !== false);

  return (
    <div className="space-y-6 pt-2">
      <dl className="grid grid-cols-1 gap-4 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4 text-[14px] sm:grid-cols-3">
        <div>
          <dt className="text-[var(--jc-muted)]">Operating carrier</dt>
          <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)]">
            {op.operatorName}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--jc-muted)]">DGCA NSOP permit</dt>
          <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)]">
            {op.permitNumber}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--jc-muted)]">Reference list date</dt>
          <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)]">
            {op.permitReferenceDate}
          </dd>
        </div>
      </dl>

      {op.publicFleetRecordNote && (
        <p className="m-0 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
          {op.publicFleetRecordNote}
        </p>
      )}

      {op.tails.length > 0 && (
        <div>
          <h4 className="m-0 text-[14px] font-semibold text-[var(--jc-ink)]">
            Permit-listed tail registrations ({activeTails.length} active for quote)
          </h4>
          <ul className="mt-3 flex flex-wrap gap-2 list-none p-0">
            {op.tails.map((t) => (
              <li key={t.registration}>
                <Badge
                  variant="outline"
                  className="border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-3 py-1.5 text-[13px] text-[var(--jc-ink)]"
                >
                  <span className="font-mono font-semibold">{t.registration}</span>
                  {t.seatsListed !== null && (
                    <span className="ml-1.5 text-[var(--jc-muted)]">
                      ({t.seatsListed} seats)
                    </span>
                  )}
                  {t.activeForQuote === false && (
                    <span className="ml-1.5 font-semibold text-[var(--jc-danger)]">
                      Unverified
                    </span>
                  )}
                </Badge>
              </li>
            ))}
          </ul>
          {op.tails.some((t) => t.note) && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-[13.5px] text-[var(--jc-muted)]">
              {op.tails
                .filter((t) => Boolean(t.note))
                .map((t) => (
                  <li key={`note-${t.registration}`}>
                    <strong className="text-[var(--jc-ink)]">{t.registration}:</strong>{" "}
                    {t.note}
                  </li>
                ))}
            </ul>
          )}
        </div>
      )}

      <div>
        <h4 className="flex items-center gap-2 m-0 text-[14px] font-semibold text-[var(--jc-ink)]">
          <ShieldAlert aria-hidden="true" className="size-4 text-[var(--jc-teal)]" />
          <span>Confirm before quoting</span>
        </h4>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[var(--jc-ink)]">
          {op.confirmBeforeQuoting.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="m-0 text-[14px] font-semibold text-[var(--jc-ink)]">
          Linked reference documents
        </h4>
        <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 list-none p-0 text-[13.5px]">
          {aircraft.sources.map((src) => (
            <li key={src.url}>
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--jc-teal)] underline underline-offset-4 hover:opacity-80"
              >
                {src.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function DgcaVerificationDrawer({
  aircraft,
}: DgcaVerificationDrawerProps) {
  const mode = aircraft.operatorDisclosure.mode;

  if (mode === "hidden") {
    const safeSources = aircraft.sources.filter(
      (src) =>
        !/gmr|flysafe|pawanhans|jetphotos|aaib\.gov\.in/i.test(
          `${src.label} ${src.url}`
        )
    );
    return (
      <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
          <FileCheck2 aria-hidden="true" className="size-4 shrink-0" />
          <span>Charter compliance &amp; verification</span>
        </div>
        <h2 className="jc-display-title mt-2 m-0 text-[var(--jc-ink)]">
          Operator assignment &amp; itinerary confirmation
        </h2>
        <p className="mt-3 mb-0 max-w-[66ch] text-[15px] leading-relaxed text-[var(--jc-muted)]">
          Jayant Charter arranges charters around custom routes using licensed DGCA Non-Scheduled Operator Permit (NSOP) and international Air Operator Certificate (AOC) carriers. The specific operating carrier, aircraft registration, installed cabin seating, baggage allowance, and runway or helipad clearance are identified clearly in writing before booking confirmation.
        </p>
        {safeSources.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 list-none p-0 text-[13.5px]">
            {safeSources.map((src) => (
              <li key={src.url}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[var(--jc-teal)] underline underline-offset-4 hover:opacity-80"
                >
                  {src.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (mode === "open") {
    return (
      <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
          <FileCheck2 aria-hidden="true" className="size-4 shrink-0" />
          <span>DGCA permit &amp; verification reference</span>
        </div>
        <h2 className="jc-display-title mt-2 m-0 text-[var(--jc-ink)]">
          Operating carrier, tail list &amp; pre-quote checks
        </h2>
        <div className="mt-4">
          <VerificationBody aircraft={aircraft} />
        </div>
      </div>
    );
  }

  // Default: "drawer" (clean collapsible Accordion)
  return (
    <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] px-5 py-2 sm:px-7">
      <Accordion>
        <AccordionItem value="dgca-verification" className="border-b-0">
          <AccordionTrigger className="py-5 text-left hover:no-underline">
            <div className="min-w-0 pr-4">
              <span className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
                <FileCheck2 aria-hidden="true" className="size-4 shrink-0" />
                <span>DGCA permit &amp; verification reference</span>
              </span>
              <span className="mt-1 block font-serif text-[21px] leading-snug font-normal text-[var(--jc-ink)]">
                Operating carrier details, tail registrations &amp; pre-quote checklist
              </span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6">
            <VerificationBody aircraft={aircraft} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
