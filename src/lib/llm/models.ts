/**
 * Gemini 3.1–3.8 chain ordered by free-tier RPD/RPM (highest first).
 * Quotas vary per project — verify in Google AI Studio.
 *
 * Observed free-tier (approx Nov 2026):
 * - flash-lite 3.5 / 3.1 → ~15 RPM, ~500 RPD
 * - flash 3.6 / 3.8     → ~5 RPM, ~20 RPD
 */
export const DEFAULT_GEMINI_FALLBACK_ORDER = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
] as const;

export type GeminiModelId = (typeof DEFAULT_GEMINI_FALLBACK_ORDER)[number] | string;

export function resolveFallbackOrder(): string[] {
  const raw = process.env.GEMINI_FALLBACK_ORDER?.trim();
  if (!raw) return [...DEFAULT_GEMINI_FALLBACK_ORDER];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function isRetryableLlmError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  const status =
    typeof err === "object" && err && "status" in err
      ? Number((err as { status?: number }).status)
      : undefined;

  if (status === 429 || status === 503) return true;
  if (/429|RESOURCE_EXHAUSTED|rate.?limit|quota|overloaded|503|UNAVAILABLE|timeout/i.test(message)) {
    return true;
  }
  return false;
}
