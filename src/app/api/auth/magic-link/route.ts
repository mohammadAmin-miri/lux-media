import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/auth";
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
        { error: "درخواست نامعتبر است." },
        { status: 403 }
      );
    }

    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`magic-ip:${ip}`, 5, FIFTEEN_MINUTES_MS);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های شما زیاد است. لطفاً کمی بعد دوباره تلاش کنید." },
        {
          status: 429,
          headers: { "Retry-After": String(ipLimit.retryAfterSec) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const rawEmail = typeof body?.email === "string" ? body.email.trim() : "";
    const email = rawEmail.toLowerCase();

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "لطفاً یک آدرس ایمیل معتبر وارد کنید." },
        { status: 400 }
      );
    }

    const emailLimit = checkRateLimit(
      `magic-email:${email}`,
      3,
      FIFTEEN_MINUTES_MS
    );
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { error: "برای این ایمیل به تازگی لینک ارسال شده است. لطفاً چند دقیقه صبر کنید." },
        {
          status: 429,
          headers: { "Retry-After": String(emailLimit.retryAfterSec) },
        }
      );
    }

    const isProd = process.env.NODE_ENV === "production";
    const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
    if (isProd && !configuredAppUrl) {
      console.error("NEXT_PUBLIC_APP_URL is missing in production.");
      return NextResponse.json(
        { error: "پیکربندی آدرس سایت کامل نیست." },
        { status: 503 }
      );
    }

    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpFrom =
      process.env.SMTP_FROM?.trim() ||
      `رسانه لوکس <${smtpUser || "no-reply@luxmedia.ir"}>`;

    const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);
    if (isProd && !hasSmtp) {
      console.error("SMTP credentials are not configured in production.");
      return NextResponse.json(
        { error: "سرویس ارسال ایمیل در سرور پیکربندی نشده است." },
        { status: 503 }
      );
    }

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + FIFTEEN_MINUTES_MS);

    await prisma.magicLinkToken.create({
      data: {
        email,
        tokenHash,
        expiresAt,
      },
    });

    const baseUrl = (configuredAppUrl || request.nextUrl.origin).replace(
      /\/+$/,
      ""
    );
    const magicLink = `${baseUrl}/api/auth/verify?token=${encodeURIComponent(token)}`;

    if (hasSmtp) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: smtpFrom,
        to: email,
        subject: "لینک ورود به رسانه لوکس",
        html: `
          <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; line-height: 1.8; color: #18181b; max-width: 520px; margin: 0 auto; padding: 24px;">
            <h2 style="margin: 0 0 12px;">ورود به رسانه لوکس</h2>
            <p style="margin: 0 0 20px;">برای ورود به حساب کاربری خود روی دکمه زیر کلیک کنید. این لینک تا ۱۵ دقیقه معتبر است.</p>
            <p style="margin: 0 0 24px;">
              <a href="${magicLink}" style="display: inline-block; background: #18181b; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">
                ورود به حساب کاربری
              </a>
            </p>
            <p style="font-size: 13px; color: #52525b; margin: 0;">
              اگر این درخواست از طرف شما نبوده است، این ایمیل را نادیده بگیرید.
            </p>
          </div>
        `,
      });

      return NextResponse.json({
        message: "لینک ورود به ایمیل شما ارسال شد.",
      });
    }

    // Development-only fallback when SMTP is intentionally omitted locally
    console.log(`[MagicLink][DEV] ${email} -> ${magicLink}`);

    return NextResponse.json({
      message: "لینک ورود آزمایشی ایجاد شد.",
      devMagicLink: magicLink,
    });
  } catch (error) {
    console.error("Magic link API error:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد لینک ورود. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
