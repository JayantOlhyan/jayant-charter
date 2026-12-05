import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/server/rate-limit";
import {
  searchCharterIndexHybrid,
  type SearchFilterGroup,
} from "@/server/search-index";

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

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "local";
}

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

  const payload = await searchCharterIndexHybrid(parsed.data);
  return NextResponse.json(payload, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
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

  const body = await request.json().catch(() => null);
  const parsed = SearchRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "INVALID_SEARCH_QUERY" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const payload = await searchCharterIndexHybrid(parsed.data);
  return NextResponse.json(payload, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
