import { afterEach, expect, it, vi } from "vitest";
import { buildSessionCookieOptions, getAdminConfigStatus, verifyAdminOrigin, createAdminSessionToken, verifyAdminSessionToken } from "@/server/admin-auth";

afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });
it("requires separate production credentials and invalidates expired sessions", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("ADMIN_CMS_PASSWORD", "x".repeat(36));
  for (const value of ["", "short", "x".repeat(36)]) {
    vi.stubEnv("ADMIN_SESSION_SECRET", value);
    expect(getAdminConfigStatus().configured).toBe(false);
  }
  vi.stubEnv("ADMIN_SESSION_SECRET", "y".repeat(40));
  vi.useFakeTimers();
  const token = createAdminSessionToken();
  expect(verifyAdminSessionToken(token).valid).toBe(true);
  vi.advanceTimersByTime(12 * 3600000);
  expect(verifyAdminSessionToken(token).valid).toBe(false);
});
it("keeps production admin cookies secure and accepts only same-origin mutations", () => {
  vi.stubEnv("NODE_ENV", "production");
  const url = "https://example.test/api/admin/auth";
  expect(buildSessionCookieOptions(undefined, new Request(url)).secure).toBe(true);
  expect(verifyAdminOrigin(new Request(url))).toBe(false);
  expect(verifyAdminOrigin(new Request(url,{headers:{Origin:"https://example.test"}}))).toBe(true);
  expect(verifyAdminOrigin(new Request(url,{headers:{Origin:"https://other.test"}}))).toBe(false);
});
