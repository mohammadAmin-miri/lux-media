import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  isValidEmail,
  isValidHttpUrl,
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
    const limit = checkRateLimit(`pitch:${ip}`, 5, FIFTEEN_MINUTES_MS);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های شما زیاد است. لطفاً کمی بعد دوباره تلاش کنید." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const body = await request.json().catch(() => null);

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const topic = typeof body?.topic === "string" ? body.topic.trim() : "";
    const sampleUrl =
      typeof body?.sampleUrl === "string" ? body.sampleUrl.trim() : "";

    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "نام و نام خانوادگی باید بین ۲ تا ۱۰۰ کاراکتر باشد" },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "لطفاً یک آدرس ایمیل معتبر وارد کنید" },
        { status: 400 }
      );
    }

    if (!topic || topic.length < 5 || topic.length > 250) {
      return NextResponse.json(
        { error: "موضوع پیشنهادی باید بین ۵ تا ۲۵۰ کاراکتر باشد" },
        { status: 400 }
      );
    }

    if (sampleUrl && !isValidHttpUrl(sampleUrl)) {
      return NextResponse.json(
        { error: "لینک نمونه‌کار باید یک نشانی معتبر با http یا https باشد" },
        { status: 400 }
      );
    }

    const user = await getSessionUser();

    await prisma.writerPitch.create({
      data: {
        name,
        email,
        topic,
        sampleUrl: sampleUrl || null,
        userId: user ? user.id : null,
      },
    });

    return NextResponse.json(
      { message: "پیشنهاد شما دریافت شد. حداکثر ۳ روز کاری پاسخ می‌دهیم." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Write-for-us API error:", error);
    return NextResponse.json(
      { error: "خطا در ثبت پیشنهاد. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
