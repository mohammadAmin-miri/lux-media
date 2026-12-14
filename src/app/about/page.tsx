import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "درباره ما",
  description:
    "آشنایی با ماموریت، ارزش‌های تحریریه و تیم نویسندگان مجله آموزشی و خبری رسانه لوکس.",
};

const EDITORIAL_VALUES = [
  {
    title: "دقت و عمق محتوایی",
    description:
      "هر مقاله پیش از انتشار از نظر صحت فنی، منابع معتبر و کاربردی بودن برای خواننده فارسی‌زبان بررسی می‌شود.",
  },
  {
    title: "تجربه مطالعه آرام و خوانا",
    description:
      "با پرهیز از شلوغی بصری و تبلیغات آزاردهنده، تمرکز اصلی را روی تایپوگرافی استاندارد و خوانایی متن می‌گذاریم.",
  },
  {
    title: "استقلال تحریریه",
    description:
      "نقدها، تحلیل‌ها و آموزش‌های رسانه لوکس بر پایه تجربه واقعی و قضاوت حرفه‌ای نویسندگان تهیه می‌شوند.",
  },
  {
    title: "یادگیری مستمر و به‌روز",
    description:
      "تازه‌ترین روندهای فناوری، طراحی محصول و کسب‌وکار دیجیتال را با زبانی شفاف و قابل اجرا پوشش می‌دهیم.",
  },
];

const EDITORIAL_TEAM = [
  {
    initial: "آ",
    name: "آرش رادمنش",
    role: "سردبیر و مدیر محتوا",
    bio: "پژوهشگر حوزه فناوری وب و استراتژی محتوا با بیش از ۸ سال تجربه در مدیریت رسانه‌های تخصصی.",
  },
  {
    initial: "ن",
    name: "نیلوفر کریمی",
    role: "دبیر بخش طراحی و تجربه کاربری",
    bio: "طراح ارشد رابط کاربری و علاقه‌مند به سیستم‌های طراحی، تایپوگرافی فارسی و دسترس‌پذیری وب.",
  },
  {
    initial: "س",
    name: "سهراب مرادی",
    role: "دبیر بخش کسب‌وکار و سئو",
    bio: "مشاور رشد ارگانیک و تحلیل‌گر استارتاپ‌ها با تمرکز بر بازاریابی محتوایی و رسانه‌های مدرن.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span>/</span>
            <span>درباره ما</span>
          </nav>
          <h1>درباره رسانه لوکس</h1>
          <p>
            رسانه لوکس یک مجله آموزشی و خبری فارسی است که با هدف ارتقای کیفیت
            محتوای تخصصی در حوزه فناوری، طراحی، وبلاگ‌نویسی و کسب‌وکار دیجیتال
            راه‌اندازی شده است.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>ارزش‌های تحریریه ما</h2>
          </div>

          <div className="cards-2">
            {EDITORIAL_VALUES.map((value) => (
              <article key={value.title} className="service-card">
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>تیم تحریریه</h2>
          </div>

          <div className="authors-grid">
            {EDITORIAL_TEAM.map((member) => (
              <article key={member.name} className="author-card">
                <div className="author-avatar" aria-hidden="true">
                  {member.initial}
                </div>
                <h3>{member.name}</h3>
                <span className="author-role">{member.role}</span>
                <p>{member.bio}</p>
              </article>
            ))}
          </div>

          <div style={{ marginTop: "2.5rem", textAlign: "center" }}>
            <Link href="/write-for-us" className="btn-submit">
              به تیم نویسندگان رسانه لوکس بپیوندید
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
