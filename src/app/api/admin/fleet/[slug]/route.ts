import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/server/admin-auth";
import {
  getEffectiveFleetAircraftBySlug,
  resetFleetAircraftOverride,
  saveFleetAircraftOverride,
} from "@/server/fleet-cms-store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { slug } = await context.params;
  const aircraft = await getEffectiveFleetAircraftBySlug(slug, {
    includeUnpublished: true,
  });
  if (!aircraft) {
    return NextResponse.json({ error: "Aircraft not found" }, { status: 404 });
  }
  return NextResponse.json({ aircraft }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { slug } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  try {
    const updated = await saveFleetAircraftOverride(
      slug,
      body,
      session.actor || "jayant-admin"
    );
    revalidatePath("/fleet");
    revalidatePath(`/fleet/${slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json(
      { aircraft: updated, savedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save aircraft";
    return NextResponse.json(
      { error: message },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { slug } = await context.params;
  try {
    const aircraft = await resetFleetAircraftOverride(slug);
    revalidatePath("/fleet");
    revalidatePath(`/fleet/${slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json(
      { aircraft, reset: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to reset aircraft";
    return NextResponse.json(
      { error: message },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }
}
