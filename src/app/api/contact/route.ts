import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  isValidEmail,
  verifySameOrigin,
} from "@/lib/security";

const ALLOWED_SUBJECTS = new Set(["تحریریه", "تبلیغات", "پشتیبانی", "سایر"]);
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
    const limit = checkRateLimit(`contact:${ip}`, 5, FIFTEEN_MINUTES_MS);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "تعداد پیام‌های ارسالی زیاد است. لطفاً کمی بعد دوباره تلاش کنید." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const body = await request.json().catch(() => null);

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const subject =
      typeof body?.subject === "string" ? body.subject.trim() : "";
    const message =
      typeof body?.message === "string" ? body.message.trim() : "";

    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "نام باید بین ۲ تا ۱۰۰ کاراکتر باشد" },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "لطفاً یک آدرس ایمیل معتبر وارد کنید" },
        { status: 400 }
      );
    }

    if (!ALLOWED_SUBJECTS.has(subject)) {
      return NextResponse.json(
        { error: "موضوع انتخاب‌شده معتبر نیست" },
        { status: 400 }
      );
    }

    if (!message || message.length < 10 || message.length > 5000) {
      return NextResponse.json(
        { error: "متن پیام باید بین ۱۰ تا ۵۰۰۰ کاراکتر باشد" },
        { status: 400 }
      );
    }

    await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject,
        message,
      },
    });

    return NextResponse.json(
      { message: "پیام شما ارسال شد. به‌زودی پاسخ می‌دهیم." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: "خطا در ارسال پیام. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
