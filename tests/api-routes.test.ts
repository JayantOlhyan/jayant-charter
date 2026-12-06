import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getInquiryDb, resetInquiryDbForTests } from "@/server/db/client";
import { inquiries } from "@/server/db/schema";
import { resetRateLimiterForTests } from "@/server/rate-limit";

const mockCookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => {
      const value = mockCookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
    set: (name: string, value: string) => {
      mockCookieJar.set(name, value);
    },
    delete: (name: string) => {
      mockCookieJar.delete(name);
    },
  })),
}));

import { POST as inquiriesPost } from "@/app/api/inquiries/route";
import {
  DELETE as adminAuthDelete,
  GET as adminAuthGet,
  POST as adminAuthPost,
} from "@/app/api/admin/auth/route";
import { GET as fleetMediaGet } from "@/app/api/fleet-media/[key]/route";
import { POST as searchPost } from "@/app/api/search/route";
import { POST as advisorPost } from "@/app/api/advisor/route";

describe("API Route Integration Suite", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.INQUIRY_DB_PATH = ":memory:";
    process.env.ADMIN_CMS_PASSWORD = "test-strong-cms-password-9876";
    mockCookieJar.clear();
    resetInquiryDbForTests();
    resetRateLimiterForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.env = { ...originalEnv };
  });

  describe("/api/inquiries POST", () => {
    it("deduplicates concurrent identical submissionKey requests cleanly without 500", async () => {
      const payload = {
        submissionKey: "concurrent-sub-key-001",
        contact: { name: "Rohan Khanna", phone: "+91 98111 22334" },
        consents: { inquiryContact: true, noticeVersion: "2026-12-06-v1" },
        source: { landingPath: "/inquire" },
      };

      const makeReq = () =>
        new NextRequest("http://localhost:3000/api/inquiries", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "198.51.100.10",
          },
          body: JSON.stringify(payload),
        });

      const [resA, resB] = await Promise.all([
        inquiriesPost(makeReq()),
        inquiriesPost(makeReq()),
      ]);

      const statuses = [resA.status, resB.status].sort();
      expect(statuses).toEqual([200, 201]);

      const bodyA = await resA.json();
      const bodyB = await resB.json();
      expect(bodyA.inquiryId).toBe(bodyB.inquiryId);

      const { db } = getInquiryDb();
      const rows = await db
        .select()
        .from(inquiries)
        .where(eq(inquiries.submissionKey, payload.submissionKey));
      expect(rows).toHaveLength(1);
    });

    it("returns 422 validation_failed with fieldErrors for invalid input and 413 for oversized payloads", async () => {
      const invalidReq = new NextRequest("http://localhost:3000/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionKey: "bad-payload-001",
          contact: { name: "A", phone: "123" },
          consents: { inquiryContact: false },
        }),
      });
      const invalidRes = await inquiriesPost(invalidReq);
      expect(invalidRes.status).toBe(422);
      const invalidData = await invalidRes.json();
      expect(invalidData.error).toBe("validation_failed");
      expect(Object.keys(invalidData.fieldErrors).length).toBeGreaterThan(0);

      const largeBody = JSON.stringify({ note: "x".repeat(17 * 1024) });
      const oversizedReq = new NextRequest("http://localhost:3000/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: largeBody,
      });
      const oversizedRes = await inquiriesPost(oversizedReq);
      expect(oversizedRes.status).toBe(413);
    });
  });

  describe("/api/admin/auth GET, POST, DELETE", () => {
    it("hides dev-fallback details in production when unauthenticated", async () => {
      vi.stubEnv("NODE_ENV", "production");
      delete process.env.ADMIN_CMS_PASSWORD;

      const res = await adminAuthGet();
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.authenticated).toBe(false);
      expect(data.config.configured).toBe(false);
      expect(data.config.isDevFallback).toBe(false);
      expect(data.actor).toBeUndefined();
    });

    it("enforces CSRF origin check (403), invalid password (401), login rate-limit (429), and cookie sign-in/out", async () => {
      const crossOriginReq = new Request("http://localhost:3000/api/admin/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Host: "localhost:3000",
          Origin: "https://evil.example",
        },
        body: JSON.stringify({ password: "test-strong-cms-password-9876" }),
      });
      const csrfRes = await adminAuthPost(crossOriginReq);
      expect(csrfRes.status).toBe(403);

      for (let i = 0; i < 10; i++) {
        const badReq = new Request("http://localhost:3000/api/admin/auth", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Host: "localhost:3000",
            Origin: "http://localhost:3000",
            "x-forwarded-for": "203.0.113.42",
          },
          body: JSON.stringify({ password: "wrong-password" }),
        });
        const badRes = await adminAuthPost(badReq);
        expect(badRes.status).toBe(401);
      }

      const throttledReq = new Request("http://localhost:3000/api/admin/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Host: "localhost:3000",
          Origin: "http://localhost:3000",
          "x-forwarded-for": "203.0.113.42",
        },
        body: JSON.stringify({ password: "test-strong-cms-password-9876" }),
      });
      const throttledRes = await adminAuthPost(throttledReq);
      expect(throttledRes.status).toBe(429);
      expect(throttledRes.headers.get("Retry-After")).toBeTruthy();

      const validReq = new Request("http://localhost:3000/api/admin/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Host: "localhost:3000",
          Origin: "http://localhost:3000",
          "x-forwarded-for": "203.0.113.43",
        },
        body: JSON.stringify({ password: "test-strong-cms-password-9876" }),
      });
      const validRes = await adminAuthPost(validReq);
      expect(validRes.status).toBe(200);
      expect(validRes.headers.get("set-cookie")).toContain("jc_admin_session=");

      const logoutReq = new Request("http://localhost:3000/api/admin/auth", {
        method: "DELETE",
        headers: {
          Host: "localhost:3000",
          Origin: "http://localhost:3000",
        },
      });
      const logoutRes = await adminAuthDelete(logoutReq);
      expect(logoutRes.status).toBe(200);
      expect(logoutRes.headers.get("set-cookie")).toContain("Max-Age=0");
    });
  });

  describe("/api/fleet-media/[key] GET", () => {
    it("returns 400 on unsafe media keys and 404 when key does not exist", async () => {
      for (const badKey of ["../secret.png", "Bad_Key.webp", "script.svg", "foo.html"]) {
        const res = await fleetMediaGet(
          new Request(`http://localhost:3000/api/fleet-media/${encodeURIComponent(badKey)}`),
          { params: Promise.resolve({ key: badKey }) }
        );
        expect(res.status).toBe(400);
      }

      const missingRes = await fleetMediaGet(
        new Request("http://localhost:3000/api/fleet-media/nonexistent-aircraft-999.webp"),
        { params: Promise.resolve({ key: "nonexistent-aircraft-999.webp" }) }
      );
      expect(missingRes.status).toBe(404);
    });
  });

  describe("/api/search POST", () => {
    it("matches concept clusters, excludes draft aircraft, and rejects >8 KB payloads with 413", async () => {
      const petRes = await searchPost(
        new Request("http://localhost:3000/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: "dog travel in cabin", category: "all", limit: 8 }),
        })
      );
      expect(petRes.status).toBe(200);
      const petData = await petRes.json();
      expect(petData.results.length).toBeGreaterThan(0);

      const draftRes = await searchPost(
        new Request("http://localhost:3000/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: "Bell 412 Dhruv", category: "fleet", limit: 20 }),
        })
      );
      expect(draftRes.status).toBe(200);
      const draftData = await draftRes.json();
      const hrefs = draftData.results.map((r: { href: string }) => r.href);
      expect(hrefs).not.toContain("/fleet/bell-412-family");
      expect(hrefs).not.toContain("/fleet/hal-dhruv-ng");

      const bigRes = await searchPost(
        new Request("http://localhost:3000/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: "q".repeat(9 * 1024) }),
        })
      );
      expect(bigRes.status).toBe(413);
    });
  });

  describe("/api/advisor POST", () => {
    it("enforces decision precedence, extracts route prefill, and blocks Aadhaar/PAN/card PII", async () => {
      // 1. group-delegation precedes other passenger rules
      const groupRes = await advisorPost(
        new Request("http://localhost:3000/api/advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "decide",
            mission: "group-delegation",
            passengers: "1-4",
            distance: "regional-domestic",
            route: "Mumbai to Dubai",
          }),
        })
      );
      expect(groupRes.status).toBe(200);
      const groupData = await groupRes.json();
      expect(groupData.prefill.service).toBe("group-charter");
      expect(groupData.prefill.from).toBe("Mumbai");
      expect(groupData.prefill.to).toBe("Dubai");

      // 2. frequent-annual precedes short-hop distance
      const annualRes = await advisorPost(
        new Request("http://localhost:3000/api/advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "decide",
            mission: "frequent-annual",
            passengers: "1-4",
            distance: "short-hop",
            route: "",
          }),
        })
      );
      expect(annualRes.status).toBe(200);
      const annualData = await annualRes.json();
      expect(annualData.recommendation.programMatch).toContain("Jayant Prive");

      // 3. wedding-celebration with 5-8 passengers recommends private-jet
      const weddingRes = await advisorPost(
        new Request("http://localhost:3000/api/advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "decide",
            mission: "wedding-celebration",
            passengers: "5-8",
            distance: "regional-domestic",
            route: "Delhi - Udaipur",
          }),
        })
      );
      expect(weddingRes.status).toBe(200);
      const weddingData = await weddingRes.json();
      expect(weddingData.prefill.service).toBe("private-jet");
      expect(weddingData.prefill.from).toBe("Delhi");
      expect(weddingData.prefill.to).toBe("Udaipur");

      // 4. PII guardrails for Aadhaar, PAN, and 16-digit card numbers
      for (const piiQuery of [
        "My Aadhaar is 1234 5678 9012 for manifest",
        "Here is my PAN ABCDE1234F",
        "Charge card 4111222233334444",
      ]) {
        const piiRes = await advisorPost(
          new Request("http://localhost:3000/api/advisor", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "qa", query: piiQuery }),
          })
        );
        expect(piiRes.status).toBe(200);
        const piiData = await piiRes.json();
        expect(piiData.answer).toMatch(/do not share/i);
      }
    });
  });
});
