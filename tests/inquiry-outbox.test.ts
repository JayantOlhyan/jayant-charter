import type { Store } from "@netlify/blobs";
import { expect, it, vi, afterEach } from "vitest";
import { acceptCloudInquiry, deliverCloudInquiry } from "@/server/inquiry-outbox";
import { CreateInquiryPayloadSchema } from "@/server/inquiry-validation";
import { defaultDispatcher } from "@/server/notification-dispatcher";

const input = CreateInquiryPayloadSchema.parse({
  submissionKey: "fixture-123456",
  contact: { name: "Synthetic Test", phone: "+91 98765 43210" },
  consents: { inquiryContact: true, noticeVersion: "2026-11-25-v1" },
  source: { landingPath: "/" },
});
function fixture() {
  let entry: unknown;
  let key = "";
  let version = 0;
  const store = {
    async get(id: string) { return id === key ? entry : null; },
    async getWithMetadata() { return { data: entry, etag: String(version) }; },
    async setJSON(id: string, data: unknown, options: { onlyIfNew?: boolean; onlyIfMatch?: string }) {
      if (options.onlyIfNew ? !!entry : options.onlyIfMatch !== String(version)) return { modified: false };
      key = id;
      entry = data;
      return { modified: true, etag: String(++version) };
    }
  } as unknown as Store;
  return { store, key: () => key, entry: () => entry };
}
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it("stores a single complete record across concurrent requests and rejects changed payloads", async () => {
  const f = fixture();
  const results = await Promise.all(["JC-1","JC-2"].map(id =>
    acceptCloudInquiry(f.store,input,"+919876543210","hash",id)));
  expect(results.map(x => x.kind).sort()).toEqual(["created","idempotent_replay"]);
  expect(results[1]).toMatchObject({ inquiryId: "JC-1" });
  expect(f.entry()).toMatchObject({ contact: { name: "Synthetic Test" }, delivery: { state: "pending" } });
  expect(await acceptCloudInquiry(f.store,input,"phone","other","JC-3")).toMatchObject({kind:"conflict"});
});

it("resumes expired leases and avoids overlapping or completed sends", async () => {
  vi.useFakeTimers();
  const f = fixture();
  await acceptCloudInquiry(f.store,input,"phone","hash","JC-1");
  const send = vi.fn().mockResolvedValueOnce({ok:false}).mockResolvedValue({ok:true});
  const run = () => deliverCloudInquiry(f.store,f.key(),{send});
  await Promise.all([run(),run()]);
  await run();
  expect(send).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(120001);
  const write = f.store.setJSON.bind(f.store);
  vi.spyOn(f.store,"setJSON").mockImplementationOnce(write).mockRejectedValueOnce(new Error("crash"));
  await expect(run()).rejects.toThrow("crash");
  await run();
  expect(send).toHaveBeenCalledTimes(2);
  vi.advanceTimersByTime(91000);
  await run();
  await run();
  expect(send).toHaveBeenCalledTimes(3);
  expect(f.entry()).toMatchObject({ delivery: { state: "delivered" } });
});

it("fails closed on persistent write failure and never dispatches unsigned owner messages", async () => {
  const f = fixture();
  vi.spyOn(f.store,"setJSON").mockRejectedValueOnce(new Error("offline"));
  await expect(acceptCloudInquiry(f.store,input,"phone","hash","JC-1")).rejects.toThrow("offline");
  vi.stubEnv("OWNER_NOTIFICATION_WEBHOOK_URL","https://example.org");
  vi.stubEnv("OWNER_NOTIFICATION_SECRET","");
  const fetch = vi.fn();
  vi.stubGlobal("fetch",fetch);
  await acceptCloudInquiry(f.store,input,"phone","hash","JC-1",defaultDispatcher);
  expect(fetch).not.toHaveBeenCalled();
  expect(f.entry()).toMatchObject({ delivery: { state:"pending", attempts:0 } });
});

it("executes scheduled redelivery without duplicating stored leads or resending completed work", async () => {
  const { store, key, entry } = fixture();
  vi.useFakeTimers();
  vi.stubEnv("CONTEXT", "production");
  vi.stubEnv("OWNER_NOTIFICATION_WEBHOOK_URL", "https://example.test/webhook");
  vi.stubEnv("OWNER_NOTIFICATION_SECRET", "test-only");
  const transport = vi.fn().mockResolvedValueOnce({ok:false, status:503}).mockResolvedValue({ok:true});
  vi.stubGlobal("fetch", transport);
  await acceptCloudInquiry(store, input, "fixture", "hash", "JC-test", defaultDispatcher);
  expect(entry()).toMatchObject({delivery:{state:"pending",attempts:1}});
  const list = async function* () { yield { blobs: [{ key: key() }] }; };
  vi.doMock("@netlify/blobs", () => ({getStore: () => ({...store, list})}));
  try {
    const run = (await import("../netlify/functions/inquiry-retries")).default;
    await run();
    expect(transport).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(300000);
    await run();
    await run();
    expect(transport).toHaveBeenCalledTimes(2);
    expect(entry()).toMatchObject({inquiryId:"JC-test",delivery:{state:"delivered",attempts:2}});
    const options = transport.mock.calls[1][1];
    expect(options.headers["Idempotency-Key"]).toBe("JC-test");
    expect(options.headers["X-Jayant-Signature"]).toHaveLength(64);
    expect(options.body).not.toContain(input.contact.name);
  } finally { vi.doUnmock("@netlify/blobs"); }
});
