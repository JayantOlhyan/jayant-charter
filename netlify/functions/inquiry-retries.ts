import { getStore } from "@netlify/blobs";
import { deliverCloudInquiry, prefix } from "../../src/server/inquiry-outbox";
import { defaultDispatcher } from "../../src/server/notification-dispatcher";

export const config = { schedule: "*/5 * * * *" };

export default async function retryOwnerNotifications() {
  if (process.env.CONTEXT === "deploy-preview" || process.env.CONTEXT === "branch-deploy") return;
  if (!process.env.OWNER_NOTIFICATION_WEBHOOK_URL || !process.env.OWNER_NOTIFICATION_SECRET) {
    console.warn("Owner notification routing paused");
    return;
  }
  const store = getStore({ name: "inquiries-prod", consistency: "strong" });
  let errors = 0;
  for await (const { blobs } of store.list({ prefix, paginate: true })) {
    for (let i = 0; i < blobs.length; i += 8) {
      const results = await Promise.allSettled(blobs.slice(i, i + 8).map(({ key }) =>
        deliverCloudInquiry(store, key, defaultDispatcher)));
      errors += results.filter(r => r.status === "rejected").length;
    }
  }
  if (errors) throw new Error("Outbox processing errors: " + errors);
}
