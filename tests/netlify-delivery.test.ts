import { readFileSync } from "node:fs";
import { expect, it, vi, afterEach } from "vitest";
import { formReference, submitToNetlifyForms } from "@/features/inquiry/netlify";
import { CreateInquiryPayloadSchema } from "@/server/inquiry-validation";

const input = CreateInquiryPayloadSchema.parse({
  submissionKey: "mock-submission-1234",
  contact: { name: "Synthetic Test", phone: "+1 202 555 0147" },
  consents: { inquiryContact: true, noticeVersion: "2026-12-15-v1" },
  source: { landingPath: "/inquire" }
});
afterEach(() => vi.unstubAllGlobals());

it("registers every posted field and sends once to the Netlify inbox", async () => {
  const post = vi.fn().mockResolvedValue({ok:true,redirected:false});
  vi.stubGlobal("fetch", post);
  const id = formReference(input.submissionKey);
  expect(await submitToNetlifyForms(input,id)).toBe(true);
  expect(post).toHaveBeenCalledTimes(1);
  const [path, req] = post.mock.calls[0];
  expect(path).toBe("/__forms.html");
  const fields = new URLSearchParams(req.body);
  const markup = readFileSync("public/__forms.html","utf8");
  for (const key of fields.keys()) expect(markup).toContain('name="'+key+'"');
  expect(fields.get("inquiryId")).toBe(id);
  expect(fields.get("form-name")).toBe("charter-inquiry");
  expect(fields.get("inquiryContact")).toBe("true");
  expect(fields.get("phone")).toBe(input.contact.phone);
});
it("refuses to acknowledge redirects, failures, missing permission or honeypots", async () => {
  const post = vi.fn().mockResolvedValueOnce({ok:true,redirected:true}).mockResolvedValueOnce({ok:false}).mockRejectedValueOnce(new Error("offline"));
  vi.stubGlobal("fetch", post);
  for(let i=0;i<3;i++) expect(await submitToNetlifyForms(input,"JC-TEST")).toBe(false);
  expect(await submitToNetlifyForms({...input,honeypot:"filled"},"JC-TEST")).toBe(false);
  expect(await submitToNetlifyForms({...input,consents:{...input.consents,inquiryContact:JSON.parse("false")}},"JC-TEST")).toBe(false);
  expect(post).toHaveBeenCalledTimes(3);
});
