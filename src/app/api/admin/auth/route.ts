import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  buildSessionCookieOptions,
  createAdminSessionToken,
  getAdminSession,
  verifyAdminOrigin,
  verifyAdminPassword,
} from "@/server/admin-auth";
import { checkRateLimit, getClientIp } from "@/server/rate-limit";

const LoginBodySchema = z.object({
  password: z.string().min(1).max(200),
});

export async function GET() {
  const session = await getAdminSession();
  const safeConfig =
    process.env.NODE_ENV === "production" && !session.authenticated
      ? { configured: session.config.configured, isDevFallback: false }
      : session.config;
  return NextResponse.json(
    {
      authenticated: session.authenticated,
      ...(session.actor ? { actor: session.actor } : {}),
      config: safeConfig,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  if (!verifyAdminOrigin(req)) {
    return NextResponse.json(
      { error: "Forbidden cross-origin request." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-login:${ip}`, {
    maxRequests: 10,
    windowMs: 10 * 60 * 1000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many sign-in attempts. Wait ${limit.retryAfterSeconds} seconds and try again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = LoginBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Password is required." }, { status: 400 });
  }

  const current = await getAdminSession();
  if (!current.config.configured) {
    return NextResponse.json(
      {
        error:
          "ADMIN_CMS_PASSWORD is not configured on this server. Set ADMIN_CMS_PASSWORD in environment variables to enable CMS sign-in.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!verifyAdminPassword(parsed.data.password)) {
    return NextResponse.json(
      { error: "Incorrect password." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const token = createAdminSessionToken("jayant-admin");
  const res = NextResponse.json(
    { authenticated: true, actor: "jayant-admin", config: current.config },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set({
    ...buildSessionCookieOptions(undefined, req),
    value: token,
  });
  return res;
}

export async function DELETE(req: Request) {
  if (!verifyAdminOrigin(req)) {
    return NextResponse.json(
      { error: "Forbidden cross-origin request." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = NextResponse.json(
    { authenticated: false },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set({
    ...buildSessionCookieOptions(0, req),
    name: ADMIN_COOKIE_NAME,
    value: "",
  });
  return res;
}
