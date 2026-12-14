"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AuthErrorBanner() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  if (error !== "invalid_token") {
    return null;
  }

  return (
    <div
      role="alert"
      style={{
        marginBottom: "1.25rem",
        padding: "0.875rem 1rem",
        borderRadius: "10px",
        border: "1px solid #ef4444",
        background: "rgba(239, 68, 68, 0.08)",
        color: "#b91c1c",
        fontSize: "0.95rem",
      }}
    >
      لینک ورود نامعتبر است یا منقضی شده است. لطفاً دوباره درخواست لینک ورود
      بدهید.
    </div>
  );
}

export default function AuthPage() {
  const { user, showToast } = useApp();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [devMagicLink, setDevMagicLink] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user, email]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim().toLowerCase();

    if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
      setEmailError("لطفاً یک آدرس ایمیل معتبر وارد کنید.");
      return;
    }

    setEmailError(null);
    setSuccessMessage(null);
    setDevMagicLink(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message = data?.error || "خطا در ارسال لینک ورود";
        setEmailError(message);
        showToast(message);
        return;
      }

      const message = data?.message || "لینک ورود به ایمیل شما ارسال شد.";
      setSuccessMessage(message);
      showToast(message);

      if (typeof data?.devMagicLink === "string" && data.devMagicLink) {
        setDevMagicLink(data.devMagicLink);
      }
    } catch {
      const message = "خطا در ارتباط با سرور";
      setEmailError(message);
      showToast(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span>/</span>
            <span>ورود</span>
          </nav>
          <h1>ورود به رسانه لوکس</h1>
          <p>
            بدون نیاز به رمز عبور؛ ایمیل خود را وارد کنید تا لینک ورود یک‌بارمصرف
            برای شما ارسال شود.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ maxWidth: "480px", margin: "0 auto" }}>
            <Suspense fallback={null}>
              <AuthErrorBanner />
            </Suspense>

            {user && (
              <div
                style={{
                  marginBottom: "1.25rem",
                  padding: "0.875rem 1rem",
                  borderRadius: "10px",
                  border: "1px solid currentColor",
                  opacity: 0.9,
                }}
              >
                شما هم‌اکنون با ایمیل <strong>{user.email}</strong> وارد شده‌اید.{" "}
                <Link href="/dashboard" style={{ textDecoration: "underline" }}>
                  رفتن به پنل کاربری
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="auth-email">آدرس ایمیل</label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  placeholder="example@domain.com"
                  aria-invalid={Boolean(emailError)}
                  disabled={isSubmitting}
                  required
                />
                {emailError && (
                  <span className="field-error" role="alert">
                    {emailError}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="btn-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "در حال ارسال..." : "ارسال لینک ورود"}
              </button>
            </form>

            {successMessage && (
              <p
                role="status"
                aria-live="polite"
                style={{ marginTop: "1.25rem", fontWeight: 500 }}
              >
                {successMessage}
              </p>
            )}

            {devMagicLink && (
              <div
                style={{
                  marginTop: "1.25rem",
                  padding: "1rem 1.25rem",
                  borderRadius: "12px",
                  border: "1px dashed currentColor",
                  background: "rgba(16, 185, 129, 0.08)",
                }}
              >
                <p style={{ margin: "0 0 0.75rem", fontSize: "0.9rem" }}>
                  حالت توسعه محلی (بدون SMTP): برای تست ورود، روی لینک زیر کلیک
                  کنید:
                </p>
                <a
                  href={devMagicLink}
                  className="btn-primary-sm"
                  style={{ display: "inline-block" }}
                >
                  ورود فوری به پنل کاربری (لینک آزمایشی)
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
