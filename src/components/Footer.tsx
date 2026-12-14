"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

export function Footer() {
  const { showToast } = useApp();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubscribe = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      showToast("لطفاً ایمیل خود را وارد کنید");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        showToast(data?.error || data?.message || "خطا در عضویت خبرنامه");
        return;
      }

      setEmail("");
      showToast(data?.message || "عضویت شما در خبرنامه با موفقیت ثبت شد");
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="logo">
              رسانه<span>لوکس</span>
            </Link>
            <p>
              مجله آموزشی و خبری تخصصی در حوزه فناوری، طراحی، کسب‌وکار و فرهنگ
              دیجیتال با رویکردی دقیق، خواندنی و به‌روز.
            </p>
            <div className="footer-social" aria-label="شبکه‌های اجتماعی">
              <a
                href="https://t.me"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تلگرام"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 2L11 13" />
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="لینکدین"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="اینستاگرام"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>دسته‌بندی‌ها</h4>
            <ul>
              <li>
                <Link href="/articles">همه مقالات</Link>
              </li>
              <li>
                <Link href="/articles">فناوری و هوش مصنوعی</Link>
              </li>
              <li>
                <Link href="/articles">طراحی و تجربه کاربری</Link>
              </li>
              <li>
                <Link href="/articles">کسب‌وکار و استراتژی</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>لینک‌های سریع</h4>
            <ul>
              <li>
                <Link href="/services">خدمات</Link>
              </li>
              <li>
                <Link href="/write-for-us">نویسنده شوید</Link>
              </li>
              <li>
                <Link href="/studio">استودیو</Link>
              </li>
              <li>
                <Link href="/contact">تماس با ما</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>خبرنامه</h4>
            <p>جدیدترین مقالات و تحلیل‌های برگزیده را در ایمیل خود دریافت کنید.</p>
            <form className="footer-newsletter" onSubmit={handleSubscribe}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ایمیل شما..."
                aria-label="آدرس ایمیل برای خبرنامه"
                required
                disabled={isSubmitting}
              />
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "در حال ثبت..." : "عضویت"}
              </button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© ۱۴۰۴ رسانه لوکس. تمامی حقوق محفوظ است.</p>
          <div className="footer-bottom-links">
            <Link href="/about">درباره ما</Link>
            <Link href="/about">حریم خصوصی</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
