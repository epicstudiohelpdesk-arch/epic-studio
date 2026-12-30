import { NextRequest } from "next/server";

interface RateBucket {
  count: number;
  resetAt: number;
}

const RATE_BUCKETS = new Map<string, RateBucket>();

/**
 * In-memory sliding-window rate limiter to guard /api/track, /api/consent, and /api/identify
 * against abusive bots or accidental infinite event loops.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 45,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();

  if (RATE_BUCKETS.size > 5000) {
    for (const [k, bucket] of RATE_BUCKETS.entries()) {
      if (bucket.resetAt <= now) RATE_BUCKETS.delete(k);
    }
  }

  const existing = RATE_BUCKETS.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    RATE_BUCKETS.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: maxRequests - 1, resetAt };
  }

  if (existing.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    resetAt: existing.resetAt,
  };
}

export function getClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    undefined
  );
}

/**
 * Extracts coarse country/city from trusted CDN/reverse-proxy headers without
 * storing sensitive PII or raw IP addresses in first-party cookies.
 */
export function extractGeoFromHeaders(request: NextRequest): {
  country: string | null;
  city: string | null;
} {
  const rawCountry =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    request.headers.get("x-country") ||
    null;

  const rawCity =
    request.headers.get("x-vercel-ip-city") ||
    request.headers.get("x-city") ||
    null;

  let decodedCity: string | null = rawCity;
  if (rawCity) {
    try {
      decodedCity = decodeURIComponent(rawCity).slice(0, 80);
    } catch {
      decodedCity = rawCity.slice(0, 80);
    }
  }

  return {
    country: rawCountry ? rawCountry.slice(0, 12).toUpperCase() : null,
    city: decodedCity,
  };
}

export function isValidVisitorId(vid: unknown): vid is string {
  return typeof vid === "string" && /^[a-zA-Z0-9_-]{8,80}$/.test(vid);
}

export function safeMetadataJson(meta: unknown): string | null {
  if (!meta || typeof meta !== "object") return null;
  try {
    const serialized = JSON.stringify(meta);
    return serialized.length > 2048 ? serialized.slice(0, 2048) : serialized;
  } catch {
    return null;
  }
}

export function computeConsentStatus(prefs: {
  analytics: boolean;
  preferences: boolean;
  marketing: boolean;
  action?: string;
}): string {
  if (prefs.action === "opt_out") return "opted_out";
  if (prefs.analytics && prefs.preferences && prefs.marketing) return "accepted_all";
  if (!prefs.analytics && !prefs.preferences && !prefs.marketing) return "necessary_only";
  return "custom";
}
