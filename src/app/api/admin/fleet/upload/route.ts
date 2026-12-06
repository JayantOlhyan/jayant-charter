import { NextResponse } from "next/server";
import { getAdminSession, verifyAdminOrigin } from "@/server/admin-auth";
import { saveUploadedFleetMedia } from "@/server/fleet-cms-store";

const MAX_UPLOAD_BODY_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  if (!verifyAdminOrigin(req)) {
    return NextResponse.json(
      { error: "Forbidden cross-origin request." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > MAX_UPLOAD_BODY_BYTES + 64 * 1024) {
    return NextResponse.json(
      { error: "Upload exceeds the 5 MB serverless payload limit." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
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

    if (file.size > MAX_UPLOAD_BODY_BYTES) {
      return NextResponse.json(
        { error: "Uploaded file exceeds the 5 MB limit." },
        { status: 413, headers: { "Cache-Control": "no-store" } }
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
