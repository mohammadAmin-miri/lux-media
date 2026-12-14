"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

const SUBJECT_OPTIONS = ["تحریریه", "تبلیغات", "پشتیبانی", "سایر"] as const;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function ContactPage() {
  const { showToast } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState<string>(SUBJECT_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): ContactErrors => {
    const nextErrors: ContactErrors = {};

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "لطفاً نام خود را وارد کنید (حداقل ۲ کاراکتر).";
    }

    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "لطفاً یک آدرس ایمیل معتبر وارد کنید.";
    }

    if (!subject.trim()) {
      nextErrors.subject = "لطفاً موضوع پیام را انتخاب کنید.";
    }

    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = "متن پیام باید حداقل ۱۰ کاراکتر باشد.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        showToast(data?.error || "خطا در ارسال پیام");
        return;
      }

      setName("");
      setEmail("");
      setSubject(SUBJECT_OPTIONS[0]);
      setMessage("");
      setErrors({});
      showToast(data?.message || "پیام شما ارسال شد. به‌زودی پاسخ می‌دهیم.");
    } catch {
      showToast("خطا در ارتباط با سرور");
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
            <span>تماس با ما</span>
          </nav>
          <h1>تماس با رسانه لوکس</h1>
          <p>
            پیشنهاد، انتقاد، درخواست همکاری یا سوالی دارید؟ فرم زیر را تکمیل
            کنید تا تیم ما در کوتاه‌ترین زمان با شما تماس بگیرد.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ maxWidth: "640px", margin: "0 auto" }}
          >
            <div className="form-field">
              <label htmlFor="contact-name">نام</label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="نام و نام خانوادگی شما"
                aria-invalid={Boolean(errors.name)}
                disabled={isSubmitting}
                required
              />
              {errors.name && (
                <span className="field-error" role="alert">
                  {errors.name}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact-email">ایمیل</label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="example@domain.com"
                aria-invalid={Boolean(errors.email)}
                disabled={isSubmitting}
                required
              />
              {errors.email && (
                <span className="field-error" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact-subject">موضوع</label>
              <select
                id="contact-subject"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (errors.subject) {
                    setErrors((prev) => ({ ...prev, subject: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.subject)}
                disabled={isSubmitting}
              >
                {SUBJECT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.subject && (
                <span className="field-error" role="alert">
                  {errors.subject}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact-message">پیام</label>
              <textarea
                id="contact-message"
                rows={6}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) {
                    setErrors((prev) => ({ ...prev, message: undefined }));
                  }
                }}
                placeholder="متن پیام خود را بنویسید..."
                aria-invalid={Boolean(errors.message)}
                disabled={isSubmitting}
                required
              />
              {errors.message && (
                <span className="field-error" role="alert">
                  {errors.message}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "در حال ارسال..." : "ارسال پیام"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
