import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "jc_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface AdminConfigStatus {
  configured: boolean;
  isDevFallback: boolean;
}

function getEffectiveAdminSecret(): {
  password: string | null;
  signingSecret: string | null;
  isDevFallback: boolean;
} {
  const configuredPassword = process.env.ADMIN_CMS_PASSWORD?.trim();
  const isProd = process.env.NODE_ENV === "production";

  if (configuredPassword) {
    const signing =
      process.env.ADMIN_SESSION_SECRET?.trim() ||
      crypto
        .createHash("sha256")
        .update(`jc-admin-signing:${configuredPassword}`)
        .digest("hex");
    return {
      password: configuredPassword,
      signingSecret: signing,
      isDevFallback: false,
    };
  }

  if (!isProd) {
    const devFallback = "jayant-dev-cms";
    return {
      password: devFallback,
      signingSecret:
        process.env.ADMIN_SESSION_SECRET?.trim() ||
        "jayant-charter-local-dev-signing-secret",
      isDevFallback: true,
    };
  }

  return {
    password: null,
    signingSecret: null,
    isDevFallback: false,
  };
}

export function getAdminConfigStatus(): AdminConfigStatus {
  const cfg = getEffectiveAdminSecret();
  return {
    configured: Boolean(cfg.password),
    isDevFallback: cfg.isDevFallback,
  };
}

export function verifyAdminPassword(candidate: string): boolean {
  const cfg = getEffectiveAdminSecret();
  if (!cfg.password || !candidate) return false;
  // Fixed-length 32-byte HMAC digests eliminate password-length timing leakage
  const key = "jc-admin-password-compare";
  const a = crypto.createHmac("sha256", key).update(candidate, "utf8").digest();
  const b = crypto.createHmac("sha256", key).update(cfg.password, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

export function createAdminSessionToken(actor = "jayant-admin"): string {
  const cfg = getEffectiveAdminSecret();
  if (!cfg.signingSecret) {
    throw new Error("Admin CMS signing secret is not configured.");
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ actor, exp }), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", cfg.signingSecret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): {
  valid: boolean;
  actor?: string;
} {
  if (!token) return { valid: false };
  const cfg = getEffectiveAdminSecret();
  if (!cfg.signingSecret) return { valid: false };

  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  if (!payload || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac("sha256", cfg.signingSecret)
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length) return { valid: false };
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return { valid: false };

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { actor?: string; exp?: number };
    if (
      typeof decoded.exp !== "number" ||
      decoded.exp < Math.floor(Date.now() / 1000)
    ) {
      return { valid: false };
    }
    return { valid: true, actor: decoded.actor || "jayant-admin" };
  } catch {
    return { valid: false };
  }
}

export async function getAdminSession(): Promise<{
  authenticated: boolean;
  actor?: string;
  config: AdminConfigStatus;
}> {
  const config = getAdminConfigStatus();
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifyAdminSessionToken(raw);
  return {
    authenticated: verified.valid,
    actor: verified.actor,
    config,
  };
}

export function verifyAdminOrigin(req: Request): boolean {
  const fetchSite = req.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  const origin = req.headers.get("origin")?.trim();
  if (!origin) {
    // Non-browser API/test clients without Origin header rely on SameSite cookies;
    // reject if a foreign Referer is explicitly present.
    const referer = req.headers.get("referer")?.trim();
    if (!referer) return true;
    try {
      const refUrl = new URL(referer);
      const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
      return Boolean(host && refUrl.host === host);
    } catch {
      return false;
    }
  }

  try {
    const originHost = new URL(origin).host;
    const host =
      req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      req.headers.get("host")?.trim();
    if (host && originHost === host) return true;

    const configuredSiteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "";
    if (configuredSiteUrl) {
      return new URL(configuredSiteUrl).host === originHost;
    }
    return false;
  } catch {
    return false;
  }
}

export function buildSessionCookieOptions(
  maxAgeSeconds = SESSION_TTL_SECONDS,
  req?: Request
) {
  let isHttps = process.env.NODE_ENV === "production";
  if (req) {
    const proto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const host = (
      req.headers.get("x-forwarded-host") ||
      req.headers.get("host") ||
      ""
    ).toLowerCase();
    const isLocalHost =
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]");
    if (proto) {
      isHttps = proto === "https";
    } else if (isLocalHost) {
      isHttps = false;
    }
  }
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
