import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { getDeployStore, getStore } from "@netlify/blobs";
import {
  getAllFleetAircraftBaseline,
  getFleetAircraftBaselineBySlug,
} from "@/content/repository";
import {
  FleetAircraftCmsOverrideSchema,
  type FleetAircraftCmsOverride,
  type FleetAircraftRecord,
} from "@/content/schemas";
import { getInquiryDb } from "./db/client";
import { fleetAircraftOverrides } from "./db/schema";

export type CmsStorageBackend = "netlify-blobs" | "sqlite";

export interface FleetCmsItemSummary {
  aircraft: FleetAircraftRecord;
  hasOverride: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}

const OVERRIDE_KEY_PREFIX = "override/";
const UPLOAD_LOCAL_DIR = path.join(
  process.cwd(),
  "public",
  "media",
  "v1",
  "fleet",
  "uploads"
);

export function getCmsStorageBackend(): CmsStorageBackend {
  return process.env.NETLIFY ? "netlify-blobs" : "sqlite";
}

function getNetlifyCmsStore() {
  if (process.env.CONTEXT === "production") {
    return getStore({ name: "fleet-cms-prod", consistency: "strong" });
  }
  return getDeployStore({ name: "fleet-cms", consistency: "strong" });
}

export function getNetlifyMediaStore() {
  if (process.env.CONTEXT === "production") {
    return getStore({ name: "fleet-media-prod", consistency: "strong" });
  }
  return getDeployStore({ name: "fleet-media", consistency: "strong" });
}

function mergeAircraftWithOverride(
  baseline: FleetAircraftRecord,
  override: FleetAircraftCmsOverride | null
): FleetAircraftRecord {
  if (!override) return baseline;
  return {
    ...baseline,
    operatorDisclosure: override.operatorDisclosure,
    verificationStatus: override.verificationStatus,
    statusBannerText: override.statusBannerText ?? baseline.statusBannerText,
    status: override.status,
    gallery: override.gallery.length > 0 ? override.gallery : baseline.gallery,
    model3d: override.model3d,
  };
}

export function extractBaselineOverride(
  aircraft: FleetAircraftRecord
): FleetAircraftCmsOverride {
  return {
    operatorDisclosure: aircraft.operatorDisclosure,
    verificationStatus: aircraft.verificationStatus,
    statusBannerText: aircraft.statusBannerText ?? "",
    status: aircraft.status,
    gallery: aircraft.gallery,
    model3d: aircraft.model3d,
  };
}

async function readAllOverridesFromStore(): Promise<
  Map<string, { override: FleetAircraftCmsOverride; updatedAt: string; updatedBy: string }>
> {
  const result = new Map<
    string,
    { override: FleetAircraftCmsOverride; updatedAt: string; updatedBy: string }
  >();

  if (getCmsStorageBackend() === "netlify-blobs") {
    try {
      const store = getNetlifyCmsStore();
      const listed = await store.list({ prefix: OVERRIDE_KEY_PREFIX });
      for (const item of listed.blobs) {
        const entry = await store.get(item.key, {
          type: "json",
          consistency: "strong",
        });
        if (!entry || typeof entry !== "object") continue;
        const parsed = FleetAircraftCmsOverrideSchema.safeParse(entry);
        if (!parsed.success) continue;
        const slug = item.key.slice(OVERRIDE_KEY_PREFIX.length);
        result.set(slug, {
          override: parsed.data,
          updatedAt: parsed.data.updatedAt || "",
          updatedBy: parsed.data.updatedBy || "cms-admin",
        });
      }
      return result;
    } catch {
      return result;
    }
  }

  try {
    const { db } = getInquiryDb();
    const rows = db.select().from(fleetAircraftOverrides).all();
    for (const row of rows) {
      try {
        const raw = JSON.parse(row.overrideJson);
        const parsed = FleetAircraftCmsOverrideSchema.safeParse(raw);
        if (!parsed.success) continue;
        result.set(row.slug, {
          override: parsed.data,
          updatedAt: row.updatedAt,
          updatedBy: row.updatedBy,
        });
      } catch {
        // Ignore malformed row
      }
    }
  } catch {
    // Fallback gracefully to baseline JSON if DB is unavailable
  }

  return result;
}

async function readSingleOverrideFromStore(slug: string): Promise<{
  override: FleetAircraftCmsOverride;
  updatedAt: string;
  updatedBy: string;
} | null> {
  if (getCmsStorageBackend() === "netlify-blobs") {
    try {
      const store = getNetlifyCmsStore();
      const raw = await store.get(`${OVERRIDE_KEY_PREFIX}${slug}`, {
        type: "json",
        consistency: "strong",
      });
      if (!raw || typeof raw !== "object") return null;
      const parsed = FleetAircraftCmsOverrideSchema.safeParse(raw);
      if (!parsed.success) return null;
      return {
        override: parsed.data,
        updatedAt: parsed.data.updatedAt || "",
        updatedBy: parsed.data.updatedBy || "cms-admin",
      };
    } catch {
      return null;
    }
  }

  try {
    const { db } = getInquiryDb();
    const rows = db
      .select()
      .from(fleetAircraftOverrides)
      .where(eq(fleetAircraftOverrides.slug, slug))
      .all();
    const row = rows[0];
    if (!row) return null;
    const raw = JSON.parse(row.overrideJson);
    const parsed = FleetAircraftCmsOverrideSchema.safeParse(raw);
    if (!parsed.success) return null;
    return {
      override: parsed.data,
      updatedAt: row.updatedAt,
      updatedBy: row.updatedBy,
    };
  } catch {
    return null;
  }
}

export async function getEffectiveFleetAircraftList(options?: {
  includeUnpublished?: boolean;
}): Promise<FleetAircraftRecord[]> {
  const baseline = getAllFleetAircraftBaseline();
  const overrides = await readAllOverridesFromStore();
  const merged = baseline.map((item) => {
    const found = overrides.get(item.slug);
    return mergeAircraftWithOverride(item, found?.override ?? null);
  });

  if (options?.includeUnpublished) {
    return merged;
  }
  return merged.filter((item) => item.status === "published");
}

export async function getEffectiveFleetCmsAdminList(): Promise<
  FleetCmsItemSummary[]
> {
  const baseline = getAllFleetAircraftBaseline();
  const overrides = await readAllOverridesFromStore();
  return baseline.map((item) => {
    const found = overrides.get(item.slug);
    return {
      aircraft: mergeAircraftWithOverride(item, found?.override ?? null),
      hasOverride: Boolean(found),
      updatedAt: found?.updatedAt ?? null,
      updatedBy: found?.updatedBy ?? null,
    };
  });
}

export async function getEffectiveFleetAircraftBySlug(
  slug: string,
  options?: { includeUnpublished?: boolean }
): Promise<FleetAircraftRecord | undefined> {
  const baseline = getFleetAircraftBaselineBySlug(slug);
  if (!baseline) return undefined;

  const found = await readSingleOverrideFromStore(slug);
  const merged = mergeAircraftWithOverride(baseline, found?.override ?? null);

  if (!options?.includeUnpublished && merged.status !== "published") {
    return undefined;
  }
  return merged;
}

export async function saveFleetAircraftOverride(
  slug: string,
  input: unknown,
  actor = "jayant-admin"
): Promise<FleetAircraftRecord> {
  const baseline = getFleetAircraftBaselineBySlug(slug);
  if (!baseline) {
    throw new Error(`Unknown aircraft slug: ${slug}`);
  }

  const parsed = FleetAircraftCmsOverrideSchema.parse(input);
  const now = new Date().toISOString();
  const payload: FleetAircraftCmsOverride = {
    ...parsed,
    updatedAt: now,
    updatedBy: actor,
  };

  if (getCmsStorageBackend() === "netlify-blobs") {
    const store = getNetlifyCmsStore();
    await store.setJSON(`${OVERRIDE_KEY_PREFIX}${slug}`, payload);
  } else {
    const { db } = getInquiryDb();
    db.insert(fleetAircraftOverrides)
      .values({
        slug,
        overrideJson: JSON.stringify(payload),
        updatedAt: now,
        updatedBy: actor,
      })
      .onConflictDoUpdate({
        target: fleetAircraftOverrides.slug,
        set: {
          overrideJson: JSON.stringify(payload),
          updatedAt: now,
          updatedBy: actor,
        },
      })
      .run();
  }

  return mergeAircraftWithOverride(baseline, payload);
}

export async function resetFleetAircraftOverride(
  slug: string
): Promise<FleetAircraftRecord> {
  const baseline = getFleetAircraftBaselineBySlug(slug);
  if (!baseline) {
    throw new Error(`Unknown aircraft slug: ${slug}`);
  }

  if (getCmsStorageBackend() === "netlify-blobs") {
    const store = getNetlifyCmsStore();
    await store.delete(`${OVERRIDE_KEY_PREFIX}${slug}`);
  } else {
    const { db } = getInquiryDb();
    db.delete(fleetAircraftOverrides)
      .where(eq(fleetAircraftOverrides.slug, slug))
      .run();
  }

  return baseline;
}

export async function saveUploadedFleetMedia(params: {
  slug: string;
  buffer: Buffer;
  mimeType: string;
  originalName: string;
}): Promise<{
  url: string;
  width?: number;
  height?: number;
  kind: "image" | "glb";
}> {
  const cleanSlug = params.slug.replace(/[^a-z0-9-]/g, "").slice(0, 48) || "fleet";
  const token = crypto.randomBytes(5).toString("hex");
  const isGlb =
    params.originalName.toLowerCase().endsWith(".glb") ||
    params.mimeType === "model/gltf-binary" ||
    params.mimeType === "application/octet-stream";

  if (isGlb) {
    if (params.buffer.byteLength > 15 * 1024 * 1024) {
      throw new Error("GLB model file exceeds 15 MB limit.");
    }
    // Check glTF binary magic header "glTF"
    if (params.buffer.subarray(0, 4).toString("ascii") !== "glTF") {
      throw new Error("Uploaded file is not a valid binary .glb model.");
    }
    const fileKey = `${cleanSlug}-${token}.glb`;
    if (getCmsStorageBackend() === "netlify-blobs") {
      const mediaStore = getNetlifyMediaStore();
      await mediaStore.set(fileKey, Uint8Array.from(params.buffer).buffer, {
        metadata: { contentType: "model/gltf-binary" },
      });
      return { url: `/api/fleet-media/${fileKey}`, kind: "glb" };
    }
    fs.mkdirSync(UPLOAD_LOCAL_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPLOAD_LOCAL_DIR, fileKey), params.buffer);
    return { url: `/media/v1/fleet/uploads/${fileKey}`, kind: "glb" };
  }

  if (params.buffer.byteLength > 8 * 1024 * 1024) {
    throw new Error("Image upload exceeds 8 MB limit.");
  }
  const allowedImageMimes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ]);
  if (!allowedImageMimes.has(params.mimeType)) {
    throw new Error("Supported formats: JPG, PNG, WebP, AVIF, or GLB.");
  }

  const processed = await sharp(params.buffer)
    .rotate()
    .resize(1400, null, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toBuffer({ resolveWithObject: true });

  const fileKey = `${cleanSlug}-${token}.webp`;
  if (getCmsStorageBackend() === "netlify-blobs") {
    const mediaStore = getNetlifyMediaStore();
    await mediaStore.set(fileKey, Uint8Array.from(processed.data).buffer, {
      metadata: { contentType: "image/webp" },
    });
    return {
      url: `/api/fleet-media/${fileKey}`,
      width: processed.info.width,
      height: processed.info.height,
      kind: "image",
    };
  }

  fs.mkdirSync(UPLOAD_LOCAL_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_LOCAL_DIR, fileKey), processed.data);
  return {
    url: `/media/v1/fleet/uploads/${fileKey}`,
    width: processed.info.width,
    height: processed.info.height,
    kind: "image",
  };
}
