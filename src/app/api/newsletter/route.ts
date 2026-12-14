import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  isValidEmail,
  verifySameOrigin,
} from "@/lib/security";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return NextResponse.json(
        { error: "درخواست نامعتبر است" },
        { status: 403 }
      );
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`newsletter:${ip}`, 5, FIFTEEN_MINUTES_MS);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های شما زیاد است. لطفاً کمی بعد دوباره تلاش کنید." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const body = await request.json().catch(() => null);
    const rawEmail = typeof body?.email === "string" ? body.email.trim() : "";
    const email = rawEmail.toLowerCase();

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "لطفاً یک آدرس ایمیل معتبر وارد کنید" },
        { status: 400 }
      );
    }

    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: {},
      create: { email },
    });

    return NextResponse.json(
      { message: "عضویت شما در خبرنامه با موفقیت ثبت شد" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Newsletter API error:", error);
    return NextResponse.json(
      { error: "خطا در ثبت عضویت خبرنامه" },
      { status: 500 }
    );
  }
}
