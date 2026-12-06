import { NextResponse } from "next/server";
import { getAdminSession } from "@/server/admin-auth";
import {
  getCmsStorageBackend,
  getEffectiveFleetAircraftList,
  getEffectiveFleetCmsAdminList,
} from "@/server/fleet-cms-store";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const items = await getEffectiveFleetCmsAdminList();
  return NextResponse.json(
    {
      backend: getCmsStorageBackend(),
      items,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const list = await getEffectiveFleetAircraftList({ includeUnpublished: true });
  return NextResponse.json(
    {
      exportedAt: new Date().toISOString(),
      count: list.length,
      aircraft: list,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
