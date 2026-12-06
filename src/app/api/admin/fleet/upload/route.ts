import { NextResponse } from "next/server";
import { getAdminSession } from "@/server/admin-auth";
import { saveUploadedFleetMedia } from "@/server/fleet-cms-store";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const slugRaw = String(formData.get("slug") || "fleet");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Missing uploaded file." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const result = await saveUploadedFleetMedia({
      slug: slugRaw,
      buffer: Buffer.from(arrayBuffer),
      mimeType: file.type,
      originalName: file.name,
    });

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json(
      { error: message },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}
