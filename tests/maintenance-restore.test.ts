import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { expect, it, vi } from "vitest";
import { getInquiryDb, resetInquiryDbForTests } from "@/server/db/client";
import { CreateInquiryPayloadSchema } from "@/server/inquiry-validation";
import { createDurableInquiry } from "@/server/inquiry-service";

it("restores a synthetic local inquiry, event and delivery job into an isolated SQLite copy", async () => {
  const folder = mkdtempSync(join(tmpdir(), "jc-restore-"));
  const path = join(folder, "snapshot.sqlite");
  try {
    for (const key of ["NETLIFY_BLOBS_CONTEXT", "NETLIFY", "AWS_LAMBDA_FUNCTION_NAME"]) {
      vi.stubEnv(key, undefined);
    }
    vi.stubEnv("INQUIRY_DB_PATH", ":memory:");
    resetInquiryDbForTests();
    const result = await createDurableInquiry(CreateInquiryPayloadSchema.parse({
      submissionKey: "synthetic-restore-001",
      contact: { name: "Restore Fixture", phone: "+1 202 555 0123" },
      consents: { inquiryContact: true, noticeVersion: "2026-11-25-v1" },
      source: { landingPath: "/inquire" },
    }), { dispatcher: { async send() { return { ok: true }; } } });
    if (result.kind !== "created") throw new Error("Synthetic inquiry creation failed");
    await getInquiryDb().sqlite.backup(path);
    resetInquiryDbForTests();
    const restored = new Database(path, { readonly: true, fileMustExist: true });
    try {
      expect(restored.pragma("integrity_check", { simple: true })).toBe("ok");
      expect(restored.pragma("foreign_key_check")).toEqual([]);
      expect(restored.prepare("SELECT id FROM inquiries").pluck().all()).toEqual([result.inquiryId]);
      for (const table of ["inquiry_events", "delivery_jobs"]) {
        expect(restored.prepare("SELECT inquiry_id FROM " + table).pluck().all()).toContain(result.inquiryId);
      }
    } finally {
      restored.close();
    }
  } finally {
    resetInquiryDbForTests();
    vi.unstubAllEnvs();
    rmSync(folder, { recursive: true, force: true });
  }
});
