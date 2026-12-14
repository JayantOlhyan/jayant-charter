import { NextResponse } from "next/server";
import { getSiteSettings } from "@/content/repository";
import { checkInquiryStorage } from "@/server/inquiry-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = getSiteSettings();
  try {
    await checkInquiryStorage();
    return NextResponse.json(
      {
        status: "ok",
        intakeEnabled: settings.featureFlags.enableIntake,
        live3DEnabled: settings.featureFlags.enableLive3D,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        intakeEnabled: false,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
