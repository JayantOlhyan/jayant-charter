import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/server/rate-limit";
import {
  searchCharterIndexHybrid,
  type SearchFilterGroup,
} from "@/server/search-index";

const MAX_SEARCH_BODY_BYTES = 8 * 1024;

const FilterGroupEnum = z.enum([
  "all",
  "faqs",
  "services",
  "fleet",
  "pricing",
  "hubs",
  "policies",
]);

const SearchRequestSchema = z.object({
  query: z.string().trim().max(240).optional().default(""),
  category: FilterGroupEnum.optional().default("all"),
  limit: z.number().int().min(1).max(20).optional().default(8),
});

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`search:${ip}`, {
    maxRequests: 60,
    windowMs: 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "RATE_LIMITED", retryAfterSeconds: rl.retryAfterSeconds },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  const url = new URL(request.url);
  const rawCategory = url.searchParams.get("category") ?? "all";
  const rawLimit = url.searchParams.get("limit");
  const parsed = SearchRequestSchema.safeParse({
    query: url.searchParams.get("q") ?? "",
    category: FilterGroupEnum.safeParse(rawCategory).success
      ? (rawCategory as SearchFilterGroup)
      : "all",
    limit: rawLimit ? Number(rawLimit) : 8,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "INVALID_SEARCH_QUERY" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const payload = await searchCharterIndexHybrid(parsed.data);
    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "SEARCH_UNAVAILABLE" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`search:${ip}`, {
    maxRequests: 60,
    windowMs: 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "RATE_LIMITED", retryAfterSeconds: rl.retryAfterSeconds },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_SEARCH_BODY_BYTES) {
    return NextResponse.json(
      { error: "PAYLOAD_TOO_LARGE" },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawText = await request.text().catch(() => "");
  if (Buffer.byteLength(rawText, "utf8") > MAX_SEARCH_BODY_BYTES) {
    return NextResponse.json(
      { error: "PAYLOAD_TOO_LARGE" },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown = null;
  try {
    body = JSON.parse(rawText);
  } catch {
    body = null;
  }

  const parsed = SearchRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "INVALID_SEARCH_QUERY" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const payload = await searchCharterIndexHybrid(parsed.data);
    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "SEARCH_UNAVAILABLE" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
