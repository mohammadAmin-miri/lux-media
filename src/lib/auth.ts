import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "lux_session";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const DEV_FALLBACK_SECRET =
  "lux-media-dev-fallback-secret-change-in-production";

export interface SessionPayload {
  userId: number;
  email: string;
  name?: string | null;
  ver: number;
  exp: number;
}

export interface SessionUser {
  id: number;
  email: string;
  name: string | null;
  role: string;
}

function getAuthSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET must be configured with at least 32 characters in production."
    );
  }

  return configured || DEV_FALLBACK_SECRET;
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function signData(data: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(data)
    .digest("base64url");
}

export function createSessionToken(payload: {
  userId: number;
  email: string;
  name?: string | null;
  ver: number;
}): string {
  const fullPayload: SessionPayload = {
    userId: payload.userId,
    email: payload.email,
    name: payload.name ?? null,
    ver: payload.ver,
    exp: Date.now() + SESSION_TTL_MS,
  };

  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString(
    "base64url"
  );
  const signature = signData(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) {
      return null;
    }

    const [encoded, signature] = parts;
    const expectedSignature = signData(encoded);

    const sigBuffer = Buffer.from(signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");

    if (
      sigBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;

    if (
      typeof decoded.userId !== "number" ||
      typeof decoded.email !== "string" ||
      typeof decoded.ver !== "number" ||
      typeof decoded.exp !== "number"
    ) {
      return null;
    }

    if (Date.now() > decoded.exp) {
      return null;
    }

    return {
      userId: decoded.userId,
      email: decoded.email,
      name: decoded.name ?? null,
      ver: decoded.ver,
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
      return null;
    }

    const payload = verifySessionToken(token);
    if (!payload) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        tokenVersion: true,
      },
    });

    if (!user || user.tokenVersion !== payload.ver) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  } catch {
    return null;
  }
}
