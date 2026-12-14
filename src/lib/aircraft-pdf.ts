import type { PublicCatalogueAircraft } from "./aircraft-catalogue";
import { reconcileHubRouteMetrics } from "./route-calculator";

export interface PdfRouteContext {
  from?: string;
  to?: string;
  passengers?: number;
  notes?: string;
}

function toPdfAscii(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2192/g, "->")
    .replace(/\u00b3/g, "3")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfString(text: string): string {
  return toPdfAscii(text)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = toPdfAscii(text);
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class PdfPageBuilder {
  private pages: string[][] = [[]];
  private y = 740;
  private readonly left = 48;
  private readonly right = 547;
  private readonly minY = 58;

  private currentOps(): string[] {
    return this.pages[this.pages.length - 1]!;
  }

  private ensureSpace(needed: number) {
    if (this.y - needed < this.minY) {
      this.pages.push([]);
      this.y = 748;
      this.drawPageHeaderContinuation();
    }
  }

  private drawPageHeaderContinuation() {
    const ops = this.currentOps();
    ops.push("0.063 0.110 0.173 rg");
    ops.push("0 770 595 72 re f");
    ops.push("0.698 0.584 0.392 RG 1.2 w 48 768 m 547 768 l S");
    ops.push("BT /F2 11 Tf 0.96 0.945 0.91 rg 48 796 Td (JAYANT CHARTER - AIRCRAFT REFERENCE DOSSIER) Tj ET");
    this.y = 736;
  }

  drawHeroHeader(title: string, subtitle: string, catalogCode: string) {
    const ops = this.currentOps();
    // Midnight navy masthead
    ops.push("0.063 0.110 0.173 rg");
    ops.push("0 732 595 110 re f");
    // Champagne accent rule
    ops.push("0.698 0.584 0.392 RG 1.5 w 48 730 m 547 730 l S");

    ops.push(
      `BT /F2 9 Tf 0.698 0.584 0.392 rg 48 814 Td (${escapePdfString(`JAYANT CHARTER  |  CATALOGUE ${catalogCode}`)}) Tj ET`
    );
    ops.push(
      `BT /F2 20 Tf 0.961 0.945 0.910 rg 48 784 Td (${escapePdfString(title)}) Tj ET`
    );
    ops.push(
      `BT /F1 10.5 Tf 0.875 0.835 0.788 rg 48 758 Td (${escapePdfString(subtitle)}) Tj ET`
    );
    this.y = 706;
  }

  drawNoticeBox(text: string) {
    const lines = wrapText(text, 84);
    const boxH = lines.length * 13 + 16;
    this.ensureSpace(boxH + 10);
    const ops = this.currentOps();
    const bottomY = this.y - boxH + 10;
    ops.push("0.953 0.925 0.878 rg");
    ops.push(`${this.left} ${bottomY} ${this.right - this.left} ${boxH} re f`);
    ops.push("0.698 0.584 0.392 RG 0.8 w");
    ops.push(`${this.left} ${bottomY} ${this.right - this.left} ${boxH} re S`);

    let textY = this.y - 6;
    for (const line of lines) {
      ops.push(
        `BT /F1 9.2 Tf 0.094 0.078 0.075 rg ${this.left + 10} ${textY} Td (${escapePdfString(line)}) Tj ET`
      );
      textY -= 13;
    }
    this.y = bottomY - 16;
  }

  drawSectionTitle(heading: string) {
    this.ensureSpace(28);
    const ops = this.currentOps();
    ops.push(
      `BT /F2 12 Tf 0.063 0.110 0.173 rg ${this.left} ${this.y} Td (${escapePdfString(heading)}) Tj ET`
    );
    ops.push(`0.698 0.584 0.392 RG 0.75 w ${this.left} ${this.y - 5} m ${this.right} ${this.y - 5} l S`);
    this.y -= 20;
  }

  drawKeyValueRow(label: string, value: string) {
    const wrappedVal = wrapText(value, 54);
    const rowH = Math.max(1, wrappedVal.length) * 13 + 4;
    this.ensureSpace(rowH);
    const ops = this.currentOps();
    ops.push(
      `BT /F2 9.5 Tf 0.388 0.357 0.341 rg ${this.left} ${this.y} Td (${escapePdfString(label)}) Tj ET`
    );
    let vy = this.y;
    for (const line of wrappedVal) {
      ops.push(
        `BT /F1 9.5 Tf 0.094 0.078 0.075 rg 215 ${vy} Td (${escapePdfString(line)}) Tj ET`
      );
      vy -= 13;
    }
    ops.push(`0.85 0.82 0.78 RG 0.4 w ${this.left} ${vy + 7} m ${this.right} ${vy + 7} l S`);
    this.y = vy - 2;
  }

  drawBullet(text: string) {
    const lines = wrapText(text, 84);
    this.ensureSpace(lines.length * 13 + 4);
    const ops = this.currentOps();
    lines.forEach((line, idx) => {
      const prefix = idx === 0 ? "- " : "  ";
      ops.push(
        `BT /F1 9.3 Tf 0.15 0.13 0.12 rg ${this.left + 4} ${this.y} Td (${escapePdfString(`${prefix}${line}`)}) Tj ET`
      );
      this.y -= 13;
    });
    this.y -= 2;
  }

  addGap(pts = 10) {
    this.y -= pts;
  }

  finalize(footerUrl: string, reviewedAt: string): Uint8Array {
    const totalPages = this.pages.length;
    const pageContentStrings = this.pages.map((ops, index) => {
      const footerOps = [
        "0.85 0.82 0.78 RG 0.5 w 48 42 m 547 42 l S",
        `BT /F1 8.2 Tf 0.388 0.357 0.341 rg 48 28 Td (${escapePdfString(`Jayant Charter | Reference: ${footerUrl} | Reviewed ${reviewedAt}`)}) Tj ET`,
        `BT /F1 8.2 Tf 0.388 0.357 0.341 rg 496 28 Td (${escapePdfString(`Page ${index + 1} of ${totalPages}`)}) Tj ET`,
      ];
      return [...ops, ...footerOps].join("\n");
    });

    // Build PDF 1.4 objects
    // 1: Catalog, 2: Pages, 3: Font Regular, 4: Font Bold, then pairs of (Page, Contents)
    const objects: string[] = [];
    const pageObjNums: number[] = [];

    for (let i = 0; i < pageContentStrings.length; i += 1) {
      pageObjNums.push(5 + i * 2);
    }

    objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    objects.push(
      `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjNums.length} >>\nendobj\n`
    );
    objects.push(
      "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
    );
    objects.push(
      "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n"
    );

    for (let i = 0; i < pageContentStrings.length; i += 1) {
      const pageNum = 5 + i * 2;
      const contentNum = pageNum + 1;
      const stream = pageContentStrings[i]!;
      const streamByteLen = new TextEncoder().encode(stream).length;
      objects.push(
        `${pageNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNum} 0 R >>\nendobj\n`
      );
      objects.push(
        `${contentNum} 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${stream}\nendstream\nendobj\n`
      );
    }

    const encoder = new TextEncoder();
    const chunks: Uint8Array[] = [];
    let offset = 0;
    const header = "%PDF-1.4\n";
    const headerBytes = encoder.encode(header);
    chunks.push(headerBytes);
    offset += headerBytes.length;

    const offsets: number[] = [0];
    for (const obj of objects) {
      offsets.push(offset);
      const bytes = encoder.encode(obj);
      chunks.push(bytes);
      offset += bytes.length;
    }

    const xrefStart = offset;
    const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
    for (let i = 1; i < offsets.length; i += 1) {
      xrefLines.push(`${String(offsets[i]!).padStart(10, "0")} 00000 n \n`);
    }
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
    const tailBytes = encoder.encode(xrefLines.join("") + trailer);
    chunks.push(tailBytes);

    const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
    const out = new Uint8Array(totalLen);
    let cursor = 0;
    for (const c of chunks) {
      out.set(c, cursor);
      cursor += c.length;
    }
    return out;
  }
}

export function generateAircraftDossierPdfBytes(
  aircraft: PublicCatalogueAircraft,
  routeContext?: PdfRouteContext
): Uint8Array {
  const builder = new PdfPageBuilder();
  builder.drawHeroHeader(
    aircraft.displayTitle,
    `${aircraft.manufacturer} - ${aircraft.classification}`,
    aircraft.catalogNumber
  );

  builder.drawNoticeBox(
    "ILLUSTRATIVE REFERENCE DOSSIER: Jayant Charter coordinates private jet, group charter, and helicopter inquiries through licensed air carriers identified before booking confirmation. Specifications, seating, and range figures below are baseline references; exact tail availability, permits, and pricing are confirmed per itinerary."
  );

  if (routeContext && (routeContext.from || routeContext.to || routeContext.passengers)) {
    builder.drawSectionTitle("Selected Inquiry & Route Brief");
    if (routeContext.from || routeContext.to) {
      builder.drawKeyValueRow(
        "Itinerary sector",
        `${routeContext.from || "Origin TBD"} -> ${routeContext.to || "Destination TBD"}`
      );
    }
    if (routeContext.passengers) {
      builder.drawKeyValueRow("Passenger count", `${routeContext.passengers} passengers`);
    }
    if (routeContext.notes) {
      builder.drawKeyValueRow("Notes", routeContext.notes);
    }
    builder.addGap(8);
  }

  builder.drawSectionTitle("Cabin, Seating & Baggage Reference");
  builder.drawKeyValueRow(
    "Typical seats (per aircraft)",
    `${aircraft.seating.sellablePassengerRange} (Listed: ${aircraft.seating.dgcaListedRange}; operator fleet inventory unconfirmed)`
  );
  builder.drawKeyValueRow("Crew configuration", aircraft.seating.crewNote);
  builder.drawKeyValueRow(
    "Cabin height",
    `${aircraft.cabin.heightLabelMetric} (${aircraft.cabin.heightLabelImperial})`
  );
  builder.drawKeyValueRow(
    "Cabin width x length",
    `${aircraft.cabin.widthLabelMetric} x ${aircraft.cabin.lengthLabelMetric}`
  );
  builder.drawKeyValueRow(
    "Cabin volume",
    `${aircraft.cabin.volumeLabelMetric} (${aircraft.cabin.volumeLabelImperial})`
  );
  builder.drawKeyValueRow(
    "Baggage hold",
    `${aircraft.baggage.volumeLabelMetric} (${aircraft.baggage.volumeLabelImperial}) - ${aircraft.baggage.weightLimitLabel}`
  );
  builder.drawKeyValueRow("Baggage guidance", aircraft.baggage.practicalGuide);
  builder.addGap(8);

  builder.drawSectionTitle("Performance, Weights & Airframe");
  builder.drawKeyValueRow(
    "Max published range",
    `${aircraft.performance.rangeLabelMetric} (${aircraft.performance.rangeLabelImperial})`
  );
  builder.drawKeyValueRow("Cruise speed", aircraft.performance.cruiseSpeedLabel);
  builder.drawKeyValueRow("Service ceiling", aircraft.performance.ceilingLabel);
  builder.drawKeyValueRow(
    "Max takeoff weight",
    `${aircraft.weights.mtowLabelMetric} (${aircraft.weights.mtowLabelImperial})`
  );
  builder.drawKeyValueRow("Powerplant", aircraft.performance.powerplant);
  builder.drawKeyValueRow(
    "Field / helipad notes",
    aircraft.performance.fieldRequirementNote
  );
  builder.addGap(8);

  builder.drawSectionTitle("Onboard Amenities (Illustrative)");
  for (const am of aircraft.amenities) {
    const tag =
      am.status === "included"
        ? "Included"
        : am.status === "optional"
          ? "Optional"
          : "Not fitted";
    builder.drawBullet(`${am.label} [${tag}]: ${am.detail}`);
  }
  builder.addGap(8);

  if (aircraft.helicopterOps) {
    builder.drawSectionTitle("Helicopter Transfers, Access & Landing Considerations");
    builder.drawBullet(aircraft.helicopterOps.engineSuitabilityNote);
    for (const item of aircraft.helicopterOps.landingConsiderations) {
      builder.drawBullet(item);
    }
    for (const item of aircraft.helicopterOps.accessConsiderations) {
      builder.drawBullet(item);
    }
    builder.addGap(8);
  }

  if (aircraft.researchNote) {
    builder.drawSectionTitle("Technical Reference, Mission Fit & Variant Caveats");
    builder.drawKeyValueRow("Reference source", aircraft.researchNote.sourceLabel);
    builder.drawKeyValueRow("Source URL", aircraft.researchNote.sourceUrl);
    builder.drawKeyValueRow("Reference figures", aircraft.researchNote.referenceFacts);
    builder.drawKeyValueRow("Mission fit", aircraft.researchNote.missionFit);
    builder.drawKeyValueRow("Variant caveats", aircraft.researchNote.variantCaveats);
    builder.addGap(8);
  }

  const primaryHub = aircraft.hubRoutes[0];
  if (primaryHub && primaryHub.routes.length > 0) {
    builder.drawSectionTitle(`Indicative Sectors from ${primaryHub.hubCity} (${primaryHub.hubCode})`);
    for (const r of primaryHub.routes.slice(0, 5)) {
      const m = reconcileHubRouteMetrics(primaryHub.hubCode, r, aircraft);
      const tierLabel =
        m.feasibility === "nonstop"
          ? "Indicative non-stop"
          : m.feasibility === "fuel-stop"
            ? `Exceeds range (est. ${m.suggestedStops} stop)`
            : "Verify payload / reserves";
      builder.drawKeyValueRow(
        `${primaryHub.hubCity} -> ${r.destination} (${r.iata})`,
        `${m.distanceKm} km (${m.distanceNm} nm) | Est. ${m.flightTimeLabel} | ${tierLabel}`
      );
    }
    builder.drawBullet(
      "Sector times use great-circle distance and ~88% of published cruise as an indicative block speed plus climb/approach allowance; winds, payload, stops, and airport/helipad clearance are confirmed by the licensed operator."
    );
    builder.addGap(8);
  }

  builder.drawSectionTitle("Unknowns & Operator Verification Checklist");
  for (const item of aircraft.unknownFields) {
    builder.drawBullet(item);
  }

  return builder.finalize(`/fleet/${aircraft.slug}`, aircraft.reviewedAt);
}
