import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "خدمات تخصصی وبلاگ‌نویسی",
  description:
    "خدمات راه‌اندازی وبلاگ، استراتژی محتوا، سئو و ویراستاری و رپورتاژ تحریریه‌ای در رسانه لوکس.",
};

const SERVICES = [
  {
    title: "راه‌اندازی وبلاگ",
    price: "از ۴.۵ میلیون تومان",
    description:
      "طراحی، پیکربندی فنی و راه‌اندازی کامل وبلاگ اختصاصی با تمرکز بر سرعت، خوانایی تایپوگرافی فارسی و استانداردهای سئو.",
    features: [
      "معماری اطلاعات و دسته‌بندی استاندارد",
      "بهینه‌سازی سرعت و تجربه مطالعه در موبایل",
      "اتصال به ابزارهای تحلیل و سرچ کنسول",
    ],
  },
  {
    title: "استراتژی محتوا",
    price: "از ۳ میلیون تومان",
    description:
      "تدوین نقشه راه محتوایی، تحقیق کلمات کلیدی و تقویم تحریریه برای رشد پایدار ترافیک ارگانیک و جذب مخاطب هدف.",
    features: [
      "تحلیل رقبا و شناسایی شکاف‌های محتوایی",
      "تقویم انتشار ۳ ماهه همراه با بریف مقاله",
      "تعریف لحن برند و راهنمای نگارش اختصاصی",
    ],
  },
  {
    title: "سئو و ویراستاری",
    price: "از ۲ میلیون تومان",
    description:
      "بازبینی ساختاری، ویراستاری زبانی و بهینه‌سازی سئوی داخلی مقالات برای افزایش ماندگاری کاربر و بهبود رتبه در گوگل.",
    features: [
      "ویراستاری تخصصی و یکدست‌سازی نگارش",
      "بهینه‌سازی عنوان‌ها، متاها و لینک‌سازی داخلی",
      "اصلاح ساختار هدینگ‌ها و خوانایی متن",
    ],
  },
  {
    title: "رپورتاژ تحریریه‌ای",
    price: "از ۱.۵ میلیون تومان",
    description:
      "نگارش و انتشار گزارش‌های تحلیلی و معرفی محصول با استاندارد تحریریه رسانه لوکس برای برندسازی معتبر و ماندگار.",
    features: [
      "نگارش اختصاصی توسط تیم تحریریه",
      "انتشار دائمی همراه با لینک‌های استاندارد",
      "معرفی در خبرنامه و شبکه‌های اجتماعی رسانه",
    ],
  },
];

const FAQS = [
  {
    question: "فرآیند شروع همکاری و ثبت سفارش چگونه است؟",
    answer:
      "پس از ارسال پیام از طریق صفحه تماس با ما، جلسه مشاوره کوتاه ۳۰ دقیقه‌ای برای بررسی نیازها، اهداف و زمان‌بندی پروژه برگزار می‌شود و سپس پروپوزال دقیق ارسال خواهد شد.",
  },
  {
    question: "آیا امکان سفارش ترکیبی خدمات یا قرارداد ماهانه وجود دارد؟",
    answer:
      "بله، تیم‌های محصول و استارتاپ‌ها می‌توانند بسته ترکیبی استراتژی محتوا، تولید مقاله و سئو را به صورت قرارداد ماهانه با گزارش عملکرد منظم دریافت کنند.",
  },
  {
    question: "زمان تحویل پروژه‌ها چقدر است؟",
    answer:
      "زمان تحویل بسته به دامنه پروژه متفاوت است؛ به طور معمول تدوین استراتژی محتوا بین ۷ تا ۱۰ روز کاری و راه‌اندازی کامل وبلاگ بین ۲ تا ۳ هفته زمان می‌برد.",
  },
];

export default function ServicesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span>/</span>
            <span>خدمات</span>
          </nav>
          <h1>خدمات تخصصی وبلاگ‌نویسی</h1>
          <p>
            راهکارهای حرفه‌ای برای برندها، استارتاپ‌ها و رسانه‌هایی که می‌خواهند
            با محتوای عمیق و استاندارد رشد کنند.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cards-2">
            {SERVICES.map((service) => (
              <article key={service.title} className="service-card">
                <div className="service-card-head">
                  <h2>{service.title}</h2>
                  <span className="article-cat">{service.price}</span>
                </div>
                <p>{service.description}</p>
                <ul>
                  {service.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <Link href="/contact" className="btn-primary-sm">
                  درخواست مشاوره و سفارش
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>سوالات متداول</h2>
          </div>

          <div className="faq-list">
            {FAQS.map((faq) => (
              <details key={faq.question} className="faq-item">
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
