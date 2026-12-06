import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/server/rate-limit";
import {
  AdvisorRequestSchema,
  runSandboxedAdvisor,
} from "@/server/charter-advisor";

const MAX_ADVISOR_BODY_BYTES = 8 * 1024;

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

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_ADVISOR_BODY_BYTES) {
    return NextResponse.json(
      { error: "PAYLOAD_TOO_LARGE", message: "Request payload is too large." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawText = await request.text().catch(() => "");
  if (Buffer.byteLength(rawText, "utf8") > MAX_ADVISOR_BODY_BYTES) {
    return NextResponse.json(
      { error: "PAYLOAD_TOO_LARGE", message: "Request payload is too large." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown = null;
  try {
    body = JSON.parse(rawText);
  } catch {
    body = null;
  }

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

  try {
    const response = await runSandboxedAdvisor(parsed.data);
    return NextResponse.json(response, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      {
        error: "ADVISOR_UNAVAILABLE",
        message: "Charter guidance is temporarily unavailable. Please try again shortly.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
