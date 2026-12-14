import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  hashToken,
} from "@/lib/auth";

const TOKEN_HEX_REGEX = /^[a-f0-9]{64}$/i;

export async function GET(request: NextRequest) {
  const invalidRedirectUrl = new URL("/auth?error=invalid_token", request.url);

  try {
    const token = request.nextUrl.searchParams.get("token")?.trim() ?? "";
    if (!TOKEN_HEX_REGEX.test(token)) {
      return NextResponse.redirect(invalidRedirectUrl);
    }

    const tokenHash = hashToken(token);
    const now = new Date();

    const user = await prisma.$transaction(async (tx) => {
      const updated = await tx.magicLinkToken.updateMany({
        where: {
          tokenHash,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });

      if (updated.count !== 1) {
        return null;
      }

      const record = await tx.magicLinkToken.findUnique({
        where: { tokenHash },
        select: { email: true },
      });

      if (!record) {
        return null;
      }

      return tx.user.upsert({
        where: { email: record.email },
        update: {},
        create: { email: record.email },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          tokenVersion: true,
        },
      });
    });

    if (!user) {
      return NextResponse.redirect(invalidRedirectUrl);
    }

    const sessionToken = createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      ver: user.tokenVersion,
    });

    const response = NextResponse.redirect(new URL("/dashboard", request.url));
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (error) {
    console.error("Verify magic link error:", error);
    return NextResponse.redirect(invalidRedirectUrl);
  }
}
