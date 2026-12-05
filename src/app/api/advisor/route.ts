import { NextResponse } from "next/server";
import { checkRateLimit } from "@/server/rate-limit";
import {
  AdvisorRequestSchema,
  runSandboxedAdvisor,
} from "@/server/charter-advisor";

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "local";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`advisor:${ip}`, {
    maxRequests: 25,
    windowMs: 5 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "RATE_LIMITED",
        message: "Too many advisor requests. Please wait a moment and try again.",
        retryAfterSeconds: rl.retryAfterSeconds,
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = AdvisorRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "INVALID_ADVISOR_REQUEST",
        message:
          parsed.error.issues[0]?.message ||
          "Please provide a valid question or decision selection.",
      },
      { status: 422, headers: { "Cache-Control": "no-store" } }
    );
  }

  const response = await runSandboxedAdvisor(parsed.data);
  return NextResponse.json(response, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
