import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  ArticlesClient,
  type ArticlesListItem,
} from "@/components/ArticlesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مقالات",
  description:
    "آرشیو کامل مقالات آموزشی و تحلیلی رسانه لوکس در حوزه فناوری، طراحی و کسب‌وکار.",
};

export default async function ArticlesPage() {
  let articles: ArticlesListItem[] = [];

  try {
    const dbArticles = await prisma.article.findMany({
      where: { published: true },
      include: { author: true },
      orderBy: { createdAt: "desc" },
    });

    articles = dbArticles.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      excerpt: item.excerpt,
      category: item.category,
      coverColor: item.coverColor,
      dateLabel: item.dateLabel,
      readTime: item.readTime,
      minutes: item.minutes,
      author: {
        name: item.author.name,
        slug: item.author.slug,
      },
    }));
  } catch (error) {
    console.error("ArticlesPage data load error:", error);
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span>/</span>
            <span>مقالات</span>
          </nav>
          <h1>مقالات رسانه لوکس</h1>
          <p>
            مجموعه‌ای از مقالات تخصصی، راهنماهای کاربردی و تحلیل‌های عمیق برای
            یادگیری و رشد حرفه‌ای.
          </p>
        </div>
      </section>

      <ArticlesClient articles={articles} />
    </>
  );
}
