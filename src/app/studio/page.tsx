"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

const SEO_CHECKLIST_ITEMS = [
  {
    id: "title",
    label: "عنوان مقاله بین ۴۵ تا ۶۵ کاراکتر است و کلیدواژه اصلی را دارد",
  },
  {
    id: "headings",
    label: "ساختار هدینگ‌ها (H2 و H3) منظم و قابل اسکن توسط خواننده است",
  },
  {
    id: "paragraphs",
    label: "پاراگراف‌ها کوتاه (حداکثر ۳ تا ۴ خط) و بدون دیوار متنی هستند",
  },
  {
    id: "links",
    label: "حداقل ۲ لینک داخلی مرتبط و منابع معتبر در متن قرار داده شده است",
  },
  {
    id: "excerpt",
    label: "چکیده یا توضیحات متا شفاف، جذاب و کمتر از ۱۵۵ کاراکتر است",
  },
];

export default function StudioPage() {
  const [text, setText] = useState("");
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [evaluationMessage, setEvaluationMessage] = useState<string | null>(
    null
  );

  const stats = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return { words: 0, minutes: 0 };
    }
    const words = trimmed.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return { words, minutes };
  }, [text]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setEvaluationMessage(null);
  };

  const handleEvaluateChecklist = () => {
    const score = checkedIds.length;
    const total = SEO_CHECKLIST_ITEMS.length;

    if (score === total) {
      setEvaluationMessage(
        `عالی! همه ${total} مورد استاندارد سئو و خوانایی رعایت شده و مقاله آماده انتشار است.`
      );
    } else if (score >= 3) {
      setEvaluationMessage(
        `خوب است (${score} از ${total}). با تکمیل ${total - score} مورد باقی‌مانده کیفیت مقاله به حداکثر می‌رسد.`
      );
    } else {
      setEvaluationMessage(
        `نیاز به بازبینی (${score} از ${total}). پیش از انتشار، موارد تیک‌نخورده را بررسی و اصلاح کنید.`
      );
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span>/</span>
            <span>استودیو</span>
          </nav>
          <h1>استودیو ابزارهای تحریریه</h1>
          <p>
            ابزارهای سریع و کاربردی برای نویسندگان و ویراستاران جهت سنجش زمان
            مطالعه و کنترل کیفیت مقالات پیش از انتشار.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cards-2">
            <article className="tool-card">
              <h2>محاسبه‌گر زمان مطالعه فارسی</h2>
              <p>
                متن مقاله خود را در کادر زیر وارد کنید تا تعداد کلمات و زمان
                تقریبی مطالعه بر مبنای ۲۰۰ کلمه در دقیقه محاسبه شود.
              </p>

              <textarea
                rows={7}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="متن مقاله خود را اینجا بنویسید یا جای‌گذاری کنید..."
                aria-label="متن مقاله برای محاسبه زمان مطالعه"
                style={{ width: "100%", marginBottom: "1rem" }}
              />

              <div className="tool-result" aria-live="polite">
                <strong>تعداد کلمات:</strong> {stats.words.toLocaleString("fa-IR")}{" "}
                کلمه
                {" · "}
                <strong>زمان تقریبی مطالعه:</strong>{" "}
                {stats.minutes > 0
                  ? `${stats.minutes.toLocaleString("fa-IR")} دقیقه`
                  : "۰ دقیقه"}
              </div>
            </article>

            <article className="tool-card">
              <h2>چک‌لیست تعاملی سئو و خوانایی</h2>
              <p>
                پیش از انتشار هر مقاله، استانداردهای زیر را بررسی و تیک بزنید:
              </p>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                  marginBottom: "1.25rem",
                }}
              >
                {SEO_CHECKLIST_ITEMS.map((item) => {
                  const isChecked = checkedIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "0.6rem",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCheck(item.id)}
                      />
                      <span>{item.label}</span>
                    </label>
                  );
                })}
              </div>

              <button
                type="button"
                className="btn-submit"
                onClick={handleEvaluateChecklist}
              >
                بررسی وضعیت مقاله
              </button>

              {evaluationMessage && (
                <p
                  style={{ marginTop: "1rem", fontWeight: 600 }}
                  role="status"
                  aria-live="polite"
                >
                  {evaluationMessage}
                </p>
              )}
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
