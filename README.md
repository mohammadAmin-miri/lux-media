# رسانه لوکس | Lux Media

مجله آموزشی و خبری تخصصی فارسی در حوزه فناوری، طراحی رابط کاربری، تایپوگرافی وب، سئو و کسب‌وکار دیجیتال — پیاده‌سازی‌شده با **Next.js 15 (App Router)**، **TypeScript**، **Prisma** و **MySQL**.

---

## پیش‌نمایش آنلاین (Live Demo)

- **آدرس سایت دمو:** [https://lux-media-demo.netlify.app](https://lux-media-demo.netlify.app) *(نسخه استاتیک و مرورگری برای نمایش زنده)*

---

## ویژگی‌های کلیدی

- **معماری کامل سرور و کلاینت (App Router):** رندر سرور (`force-dynamic`) برای تازه‌ترین مقالات، اخبار و پروفایل نویسندگان، همراه با رابط کاربری تعاملی RTL.
- **طراحی لوکس و واکنش‌گرا:** تایپوگرافی استاندارد با فونت `Vazirmatn`، نوار پیشرفت مطالعه (`ReadingProgress`)، حالت تمرکز (`Focus Mode`)، منوی کشویی موبایل و فیلتر موضوعی مقالات.
- **جستجوی زنده (`Ctrl+K`):** مودال جستجوی آنی با تاخیر هوشمند (Debounce) و اتصال به دیتابیس MySQL.
- **احراز هویت بدون رمز عبور (Magic Link):** ورود با لینک یک‌بارمصرف ایمیلی، کوکی امن `HttpOnly` امضاشده با `HMAC-SHA256` و ابطال سراسری سشن هنگام خروج (`tokenVersion`).
- **بوکمارک و پنل کاربری:** همگام‌سازی نشان‌ها در MySQL برای کاربران لاگین‌شده (و ذخیره در `localStorage` برای مهمانان)، مدیریت پروفایل و پیگیری پیشنهادهای نویسندگی.
- **استودیو تحریریه (`/studio`):** محاسبه‌گر تعداد کلمات و زمان مطالعه فارسی + چک‌لیست تعاملی ۵ مرحله‌ای سئو و خوانایی.
- **سخت‌سازی امنیتی نسخه تولید (Production Hardening):**
  - پاکسازی HTML مقالات در برابر XSS با `sanitize-html`
  - محافظت CSRF (`verifySameOrigin`) و محدودیت نرخ درخواست (Rate Limiting) روی تمام مسیرهای حساس API
  - اعتبارسنجی اتمیک و یک‌بارمصرف توکن ورود درون تراکنش Prisma (`$transaction`)
  - هدرهای امنیتی HTTP (`Content-Security-Policy`، `X-Frame-Options: DENY`، `X-Content-Type-Options: nosniff`، `Referrer-Policy`، `Permissions-Policy` و HSTS مشروط در HTTPS)

---

## پشته فنی (Tech Stack)

| بخش | فناوری |
| --- | --- |
| **فریم‌ورک** | Next.js `15.3.1` (App Router) + React `19` + TypeScript `5` |
| **دیتابیس و ORM** | MySQL + Prisma ORM `6` |
| **ارسال ایمیل** | Nodemailer `^10.6.7` (SMTP در پروداکشن) |
| **امنیت محتوا** | `sanitize-html` + `crypto` HMAC-SHA256 / SHA-256 |
| **استایل‌دهی** | CSS بومی با متغیرهای سیستم طراحی RTL |

---

## ساختار پوشه‌ها

```text
├── prisma/
│   ├── schema.prisma          # تعریف ۹ مدل MySQL (Author, Article, NewsItem, User, ...)
│   └── seed.ts                # داده‌های اولیه (۴ نویسنده، ۷ مقاله تخصصی، ۵ خبر)
├── src/
│   ├── app/
│   │   ├── api/               # مسیرهای API (auth, bookmarks, contact, newsletter, search, write-for-us)
│   │   ├── article/[slug]/    # صفحه تکی مقاله با پاکسازی XSS
│   │   ├── articles/          # آرشیو و فیلتر مقالات
│   │   ├── author/[slug]/     # پروفایل نویسندگان
│   │   ├── auth/              # صفحه ورود با Magic Link
│   │   ├── dashboard/         # پنل کاربری
│   │   ├── news/              # اخبار کوتاه
│   │   ├── services/          # خدمات وبلاگ‌نویسی و سوالات متداول
│   │   ├── studio/            # ابزارهای تحریریه (زمان مطالعه و چک‌لیست سئو)
│   │   ├── write-for-us/      # فرم ارسال پیشنهاد مقاله
│   │   ├── contact/           # فرم تماس با ما
│   │   ├── about/             # درباره ما
│   │   ├── layout.tsx         # لایه ریشه RTL و فونت وزیرمتن
│   │   └── globals.css        # سیستم طراحی کامل
│   ├── components/            # کامپوننت‌های کلاینت (Header, Footer, HomeClient, SearchModal, ...)
│   └── lib/                   # prisma.ts, auth.ts, security.ts
├── next.config.ts             # تنظیمات Next.js و هدرهای امنیتی
├── .env.example               # الگوی متغیرهای محیطی
└── Lux-Media-Code-And-Deploy-Guide.pdf  # مستندات کامل خط‌به‌خط + راهنمای دپلوی
```

---

## راه‌اندازی محلی (Local Development)

### ۱. پیش‌نیازها
- Node.js 18 یا بالاتر
- سرویس MySQL (مانند XAMPP، WAMP یا Docker)

### ۲. نصب و پیکربندی

```bash
# نصب وابستگی‌ها
npm install

# کپی کردن فایل متغیرهای محیطی و تنظیم DATABASE_URL و AUTH_SECRET
cp .env.example .env
```

مقادیر `.env` نمونه:
```env
DATABASE_URL="mysql://root:@localhost:3306/lux_media"
AUTH_SECRET="replace-with-a-strong-random-32-char-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### ۳. ساخت جداول دیتابیس و اجرای داده‌های اولیه

```bash
npx prisma db push
npm run db:seed
```

### ۴. اجرای پروژه

```bash
npm run dev
```

سپس آدرس `http://localhost:3000` را در مرورگر باز کنید. در حالت توسعه محلی اگر تنظیمات `SMTP_*` خالی باشد، لینک ورود آزمایشی Magic Link مستقیم در صفحه ورود و کنسول سرور نمایش داده می‌شود.

---

## استقرار رایگان (Free Cloud Deployment)

این پروژه برای استقرار رایگان روی ترکیب زیر آماده است:
1. **دیتابیس MySQL رایگان:** سرویس‌های **TiDB Cloud (Serverless)** یا **Aiven for MySQL** (با پارامتر `?sslaccept=strict` در `DATABASE_URL`).
2. **سرویس SMTP رایگان:** **Brevo**، **Resend** یا **Mailjet** برای ارسال ایمیل ورود در پروداکشن.
3. **میزبانی Next.js رایگان:** **Vercel** با تنظیم متغیرهای محیطی زیر:
   - `DATABASE_URL`
   - `AUTH_SECRET` (رشته تصادفی حداقل ۳۲ کاراکتری)
   - `NEXT_PUBLIC_APP_URL` (دامنه `https://...` پروژه)
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

برای مشاهده راهنمای کامل دپلوی و توضیح خط‌به‌خط همه فایل‌ها می‌توانید به فایل [`Lux-Media-Code-And-Deploy-Guide.pdf`](./Lux-Media-Code-And-Deploy-Guide.pdf) مراجعه کنید.
