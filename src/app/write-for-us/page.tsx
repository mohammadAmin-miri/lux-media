"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface PitchErrors {
  name?: string;
  email?: string;
  topic?: string;
  sampleUrl?: string;
}

export default function WriteForUsPage() {
  const { showToast } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [sampleUrl, setSampleUrl] = useState("");
  const [errors, setErrors] = useState<PitchErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): PitchErrors => {
    const nextErrors: PitchErrors = {};

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "لطفاً نام و نام خانوادگی خود را وارد کنید.";
    }

    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "لطفاً یک آدرس ایمیل معتبر وارد کنید.";
    }

    if (!topic.trim() || topic.trim().length < 5) {
      nextErrors.topic =
        "لطفاً موضوع پیشنهادی خود را واضح‌تر بنویسید (حداقل ۵ کاراکتر).";
    }

    if (sampleUrl.trim()) {
      try {
        const parsed = new URL(sampleUrl.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          nextErrors.sampleUrl = "لینک باید با http یا https شروع شود.";
        }
      } catch {
        nextErrors.sampleUrl = "فرمت لینک نمونه‌کار معتبر نیست.";
      }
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
      const res = await fetch("/api/write-for-us", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic: topic.trim(),
          sampleUrl: sampleUrl.trim() || undefined,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        showToast(data?.error || "خطا در ثبت پیشنهاد");
        return;
      }

      setName("");
      setEmail("");
      setTopic("");
      setSampleUrl("");
      setErrors({});
      showToast(
        data?.message || "پیشنهاد شما دریافت شد. حداکثر ۳ روز کاری پاسخ می‌دهیم."
      );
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
            <span>همکاری</span>
          </nav>
          <h1>نویسنده رسانه لوکس شوید</h1>
          <p>
            اگر در حوزه‌های فناوری، طراحی، توسعه وب یا کسب‌وکار دیجیتال تجربه و
            دیدگاه کاربردی دارید، خوشحال می‌شویم قلم شما را در رسانه لوکس منتشر
            کنیم.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cards-2" style={{ marginBottom: "3rem" }}>
            <article className="service-card">
              <h2>چرا با ما بنویسید؟</h2>
              <p>
                رسانه لوکس بستری حرفه‌ای برای دیده شدن تحلیل‌ها و آموزش‌های
                تخصصی شما نزد جامعه‌ای از طراحان، برنامه‌نویسان و مدیران محصول
                فراهم می‌کند.
              </p>
              <ul>
                <li>صفحه اختصاصی نویسنده با معرفی و لینک شبکه‌های اجتماعی</li>
                <li>ویراستاری تخصصی و بهینه‌سازی سئو توسط تیم تحریریه</li>
                <li>بازنشر مقالات برگزیده در خبرنامه و کانال‌های رسمی</li>
              </ul>
            </article>

            <article className="service-card">
              <h2>استانداردهای تحریریه</h2>
              <p>
                برای حفظ کیفیت و اعتبار مجله، همه مقالات ارسالی پیش از انتشار بر
                اساس معیارهای زیر بررسی می‌شوند:
              </p>
              <ul>
                <li>محتوای تالیفی، دقیق و مبتنی بر تجربه یا منابع معتبر</li>
                <li>ساختار منظم با تیترهای شفاف، مثال‌های عملی و زبان روان</li>
                <li>پرهیز از متن‌های تبلیغاتی مستقیم یا کپی‌شده از منابع دیگر</li>
              </ul>
            </article>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ maxWidth: "640px", margin: "0 auto" }}
          >
            <div className="section-header">
              <h2>ارسال پیشنهاد مقاله</h2>
            </div>

            <div className="form-field">
              <label htmlFor="pitch-name">نام و نام خانوادگی</label>
              <input
                id="pitch-name"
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
              <label htmlFor="pitch-email">ایمیل</label>
              <input
                id="pitch-email"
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
              <label htmlFor="pitch-topic">موضوع پیشنهادی</label>
              <textarea
                id="pitch-topic"
                rows={4}
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (errors.topic) {
                    setErrors((prev) => ({ ...prev, topic: undefined }));
                  }
                }}
                placeholder="عنوان و خلاصه کوتاهی از مقاله‌ای که قصد نگارش آن را دارید..."
                aria-invalid={Boolean(errors.topic)}
                disabled={isSubmitting}
                required
              />
              {errors.topic && (
                <span className="field-error" role="alert">
                  {errors.topic}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="pitch-sample">لینک نمونه‌کار (اختیاری)</label>
              <input
                id="pitch-sample"
                type="url"
                value={sampleUrl}
                onChange={(e) => {
                  setSampleUrl(e.target.value);
                  if (errors.sampleUrl) {
                    setErrors((prev) => ({ ...prev, sampleUrl: undefined }));
                  }
                }}
                placeholder="https://example.com/my-article"
                aria-invalid={Boolean(errors.sampleUrl)}
                disabled={isSubmitting}
              />
              {errors.sampleUrl && (
                <span className="field-error" role="alert">
                  {errors.sampleUrl}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "در حال ارسال..." : "ارسال پیشنهاد مقاله"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
