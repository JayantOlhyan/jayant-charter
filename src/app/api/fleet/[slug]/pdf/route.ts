import { NextRequest, NextResponse } from "next/server";
import { getEffectiveFleetAircraftBySlug } from "@/server/fleet-cms-store";
import { toPublicCatalogueAircraft } from "@/lib/aircraft-catalogue";
import { generateAircraftDossierPdfBytes } from "@/lib/aircraft-pdf";

export const runtime = "nodejs";

function sanitizeParam(raw: string | null, maxLen: number): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : undefined;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: "Invalid aircraft slug." }, { status: 400 });
  }

  const rawAircraft = await getEffectiveFleetAircraftBySlug(slug);
  if (!rawAircraft || rawAircraft.status !== "published") {
    return NextResponse.json({ error: "Aircraft not found." }, { status: 404 });
  }

  const aircraft = toPublicCatalogueAircraft(rawAircraft);
  const { searchParams } = request.nextUrl;
  const rawPax = searchParams.get("pax");
  const parsedPax = rawPax ? Number(rawPax) : NaN;

  const pdfBytes = generateAircraftDossierPdfBytes(aircraft, {
    from: sanitizeParam(searchParams.get("from"), 80),
    to: sanitizeParam(searchParams.get("to"), 80),
    passengers:
      Number.isInteger(parsedPax) && parsedPax >= 1 && parsedPax <= 500
        ? parsedPax
        : undefined,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="jayant-charter-${aircraft.slug}-dossier.pdf"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
