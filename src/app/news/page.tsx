import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "اخبار کوتاه",
  description:
    "تازه‌ترین خبرهای کوتاه و برگزیده فناوری، طراحی، وب و اکوسیستم دیجیتال در رسانه لوکس.",
};

interface NewsItemView {
  id: number;
  title: string;
  summary: string;
  dateLabel: string;
  timeAgo: string;
  category: string;
}

export default async function NewsPage() {
  let news: NewsItemView[] = [];

  try {
    const dbNews = await prisma.newsItem.findMany({
      orderBy: { createdAt: "desc" },
    });

    news = dbNews.map((item) => ({
      id: item.id,
      title: item.title,
      summary: item.summary,
      dateLabel: item.dateLabel,
      timeAgo: item.timeAgo,
      category: item.category,
    }));
  } catch (error) {
    console.error("NewsPage data load error:", error);
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span>/</span>
            <span>اخبار</span>
          </nav>
          <h1>اخبار کوتاه رسانه لوکس</h1>
          <p>
            مهم‌ترین رویدادها و خبرهای روز دنیای فناوری، طراحی و کسب‌وکار به
            زبان ساده و خلاصه.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {news.length > 0 ? (
            <div className="news-list">
              {news.map((item) => (
                <article key={item.id} className="news-item">
                  <div className="news-item-meta">
                    <span className="article-cat">{item.category}</span>
                    <span>
                      {item.dateLabel} · {item.timeAgo}
                    </span>
                  </div>
                  <h2>{item.title}</h2>
                  <p>{item.summary}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>خبری ثبت نشده است</h3>
              <p>به زودی تازه‌ترین اخبار در این بخش منتشر خواهد شد.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
