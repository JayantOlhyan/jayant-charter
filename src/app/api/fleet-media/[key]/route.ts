import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  getCmsStorageBackend,
  getNetlifyMediaStore,
} from "@/server/fleet-cms-store";

const SAFE_KEY_REGEX = /^[a-z0-9-]+\.(webp|png|jpg|glb)$/;

const ALLOWED_MIME_TYPES = new Set([
  "image/webp",
  "image/png",
  "image/jpeg",
  "model/gltf-binary",
]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  if (!SAFE_KEY_REGEX.test(key)) {
    return NextResponse.json({ error: "Invalid media key" }, { status: 400 });
  }

  const fallbackType = key.endsWith(".glb")
    ? "model/gltf-binary"
    : key.endsWith(".png")
      ? "image/png"
      : key.endsWith(".jpg")
        ? "image/jpeg"
        : "image/webp";

  if (getCmsStorageBackend() === "netlify-blobs") {
    try {
      const store = getNetlifyMediaStore();
      const entry = await store.getWithMetadata(key, {
        type: "arrayBuffer",
        consistency: "strong",
      });
      if (entry === null || !entry.data) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      const metaType =
        typeof entry.metadata?.contentType === "string" &&
        ALLOWED_MIME_TYPES.has(entry.metadata.contentType)
          ? entry.metadata.contentType
          : fallbackType;
      return new Response(entry.data, {
        status: 200,
        headers: {
          "Content-Type": metaType,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  }

  const localPath = path.join(
    process.cwd(),
    "public",
    "media",
    "v1",
    "fleet",
    "uploads",
    key
  );
  if (!fs.existsSync(localPath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const bytes = fs.readFileSync(localPath);
  return new Response(bytes, {
    status: 200,
    headers: {
      "Content-Type": fallbackType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
