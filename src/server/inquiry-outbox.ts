import { createHash } from "node:crypto";
import type { Store } from "@netlify/blobs";
import type { CreateInquiryInput } from "./inquiry-validation";
import type { CreateInquiryResult } from "./inquiry-service";
import type { NotificationDispatcher } from "./notification-dispatcher";
import { safeOperationalLog } from "./redaction";

// Submission, replay guard and pending work share one atomic create-only write.
// Updates always require the exact version read. A lost acknowledgement can
// replay the webhook, so the receiving system must deduplicate by inquiryId.
export const prefix = "intake-v2/";
interface Entry {
  inquiryId: string;
  payloadHash: string;
  submittedAt: string;
  trip: CreateInquiryInput["trip"];
  delivery: {
    state: "pending" | "sending" | "delivered" | "failed";
    attempts: number;
    due: number;
  };
}
const conflict = { kind: "conflict", message: "This submission key was already used for a different request. Please submit again." } as const;
const replay = (inquiryId: string) => ({ kind: "idempotent_replay", inquiryId, status: "received" } as const);

export async function acceptCloudInquiry(store: Store, input: CreateInquiryInput,
  phoneNormalized: string, payloadHash: string, inquiryId: string,
  dispatcher?: NotificationDispatcher): Promise<CreateInquiryResult> {
  // Legacy two-key receipts are valid only if the referenced record exists.
  if (/^[a-zA-Z0-9_-]+$/.test(input.submissionKey)) {
    const old = await store.get("key/" + input.submissionKey, { type: "json" });
    if (old) {
      if (old.payloadHash !== payloadHash) return conflict;
      const record = await store.get("inquiry/" + old.inquiryId, { type: "json" });
      if (record?.inquiryId === old.inquiryId) return replay(old.inquiryId);
      throw new Error("Incomplete legacy receipt");
    }
  }
  const key = prefix + createHash("sha256").update(input.submissionKey).digest("hex");
  const record = {
    inquiryId, payloadHash, submittedAt: new Date().toISOString(),
    contact: { name: input.contact.name, phoneNormalized, email: input.contact.email || null },
    trip: input.trip, consents: input.consents, source: input.source,
    currentStage: "received", ownerId: "jayant",
    delivery: { state: "pending", attempts: 0, due: Date.now() },
  };
  const result = await store.setJSON(key, record, { onlyIfNew: true });
  if (!result.modified) {
    const existing = await store.get(key, { type: "json" });
    if (!existing?.inquiryId || !existing.delivery) throw new Error("Missing committed record");
    return existing.payloadHash === payloadHash ? replay(existing.inquiryId) : conflict;
  }
  if (dispatcher) {
    await deliverCloudInquiry(store, key, dispatcher).catch(() =>
      safeOperationalLog("inquiry_delivery_deferred", { inquiryId }));
  }
  return { kind: "created", inquiryId, status: "received", deliveryJobId: "JOB-" + inquiryId };
}

export async function deliverCloudInquiry(store: Store, key: string, dispatcher: NotificationDispatcher) {
  const item = await store.getWithMetadata(key, { type: "json", consistency: "strong" });
  if (!item) return;
  if (!item.etag) throw new Error("Version required");
  const record: Entry = item.data;
  const job = record.delivery;
  if (job.state === "delivered" || job.state === "failed" || job.due > Date.now()) return;
  const lease = await store.setJSON(key, {
    ...record, delivery: { ...job, state: "sending", due: Date.now() + 90_000 }
  }, { onlyIfMatch: item.etag });
  if (!lease.modified || !lease.etag) return;
  const result = await dispatcher.send({
    recordKey: key, inquiryId: record.inquiryId, service: record.trip.service,
    submittedAt: record.submittedAt, possibleDuplicate: false,
  }).catch(() => ({ ok: false, errorCode: "DISPATCH_FAILED" }));
  const paused = result.errorCode === "CHANNEL_PAUSED_UNCONFIGURED";
  const attempts = job.attempts + (paused ? 0 : 1);
  const state = result.ok ? "delivered" : attempts >= 4 ? "failed" : "pending";
  const due = Date.now() + (paused ? 300000 : 60000 * 2 ** attempts);
  const saved = await store.setJSON(key, {
    ...record, delivery: { state, attempts, due, errorCode: result.errorCode ?? null }
  }, { onlyIfMatch: lease.etag });
  safeOperationalLog("inquiry_delivery_result", { inquiryId: record.inquiryId, attempts, state, saved: saved.modified });
}
