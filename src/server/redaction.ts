const SENSITIVE_KEY_RE =
  /phone|email|note|name|contact|venue|address|passport|aadhaar|pan|token|secret|password|ip|query|authorization|cookie/i;

export function safeOperationalLog(
  event: string,
  meta: Record<string, string | number | boolean | null | undefined>
) {
  const clean: Record<string, string | number | boolean | null | undefined> = {};
  for (const [key, value] of Object.entries(meta)) {
    clean[key] = SENSITIVE_KEY_RE.test(key) ? "[REDACTED]" : value;
  }
  if (process.env.NODE_ENV !== "test") {
    console.info(JSON.stringify({ ts: new Date().toISOString(), event, ...clean }));
  }
}
