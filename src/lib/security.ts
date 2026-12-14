import type { NextRequest } from "next/server";
import sanitizeHtml from "sanitize-html";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  __luxRateLimitMap?: Map<string, RateLimitEntry>;
};

const rateLimitStore =
  globalForRateLimit.__luxRateLimitMap ?? new Map<string, RateLimitEntry>();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.__luxRateLimitMap = rateLimitStore;
}

/**
 * Extracts a normalized client IP address from request headers.
 */
export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

/**
 * Checks and increments an in-memory fixed-window rate limit counter.
 * Evicts expired entries when the store grows large to prevent unbounded memory use.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();

  if (rateLimitStore.size > 5000) {
    for (const [k, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(k);
      }
    }
  }

  const current = rateLimitStore.get(key);
  if (!current || current.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (current.count >= limit) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((current.resetAt - now) / 1000)
    );
    return { allowed: false, retryAfterSec };
  }

  current.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Verifies same-origin for state-changing browser requests when Origin or Referer is supplied.
 */
export function verifySameOrigin(request: NextRequest): boolean {
  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");

  const allowedOrigins = new Set<string>([request.nextUrl.origin]);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (appUrl) {
    try {
      allowedOrigins.add(new URL(appUrl).origin);
    } catch {
      // ignore invalid configured URL
    }
  }

  if (originHeader) {
    try {
      return allowedOrigins.has(new URL(originHeader).origin);
    } catch {
      return false;
    }
  }

  if (refererHeader) {
    try {
      return allowedOrigins.has(new URL(refererHeader).origin);
    } catch {
      return false;
    }
  }

  // Non-browser API callers (no Origin/Referer) are allowed; SameSite=Lax + Origin check protects browser CSRF.
  return true;
}

/**
 * Validates email format and database column length (VarChar 191).
 */
export function isValidEmail(email: string): boolean {
  return email.length > 0 && email.length <= 191 && EMAIL_REGEX.test(email);
}

/**
 * Validates that a URL uses http/https protocol and fits within 500 chars.
 */
export function isValidHttpUrl(rawUrl: string): boolean {
  if (!rawUrl || rawUrl.length > 500) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Sanitizes article HTML against XSS while preserving editorial formatting tags.
 */
export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "code",
      "pre",
      "blockquote",
      "h2",
      "h3",
      "h4",
      "ul",
      "ol",
      "li",
      "a",
      "hr",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer nofollow",
      }),
    },
  });
}
