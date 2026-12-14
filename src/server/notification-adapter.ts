import { eq } from "drizzle-orm";
import { getInquiryDb } from "./db/client";
import { deliveryJobs } from "./db/schema";
import { safeOperationalLog } from "./redaction";

export interface DeliveryAttemptOutcome {
  jobId: string;
  state: "pending" | "delivered" | "retry_scheduled" | "failed";
  errorCode: string | null;
}

import { defaultDispatcher, type NotificationDispatcher } from "./notification-dispatcher";
export { defaultDispatcher, type NotificationDispatcher };
const MAX_RETRIES = 4;

export async function processDeliveryJob(
  jobId: string,
  payload: {
    inquiryId: string;
    service: string;
    submittedAt: string;
    possibleDuplicate: boolean;
  },
  dispatcher: NotificationDispatcher = defaultDispatcher
): Promise<DeliveryAttemptOutcome> {
  const { db } = getInquiryDb();
  const [job] = await db.select().from(deliveryJobs).where(eq(deliveryJobs.id, jobId)).limit(1);

  if (!job) {
    return { jobId, state: "failed", errorCode: "JOB_NOT_FOUND" };
  }

  const now = new Date();
  const attemptCount = job.attemptCount + 1;
  const result = await dispatcher.send(payload);

  if (result.ok) {
    await db
      .update(deliveryJobs)
      .set({
        state: "delivered",
        attemptCount,
        nextAttemptAt: null,
        lastErrorCode: null,
        updatedAt: now.toISOString(),
      })
      .where(eq(deliveryJobs.id, jobId));

    safeOperationalLog("delivery_job_delivered", {
      jobId,
      inquiryId: payload.inquiryId,
      attemptCount,
    });
    return { jobId, state: "delivered", errorCode: null };
  }

  const isPaused = result.errorCode === "CHANNEL_PAUSED_UNCONFIGURED";
  const exhausted = !isPaused && attemptCount >= MAX_RETRIES;
  const nextState = isPaused ? "pending" : exhausted ? "failed" : "retry_scheduled";
  const backoffMinutes = Math.pow(2, attemptCount) * 2;
  const nextAttemptAt =
    nextState === "retry_scheduled"
      ? new Date(now.getTime() + backoffMinutes * 60_000).toISOString()
      : null;

  await db
    .update(deliveryJobs)
    .set({
      state: nextState,
      attemptCount,
      nextAttemptAt,
      lastErrorCode: result.errorCode ?? "UNKNOWN_ERROR",
      updatedAt: now.toISOString(),
    })
    .where(eq(deliveryJobs.id, jobId));

  safeOperationalLog("delivery_job_deferred", {
    jobId,
    inquiryId: payload.inquiryId,
    state: nextState,
    attemptCount,
    errorCode: result.errorCode ?? "UNKNOWN_ERROR",
  });

  return { jobId, state: nextState, errorCode: result.errorCode ?? null };
}
