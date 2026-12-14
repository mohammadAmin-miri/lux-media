import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ArticleCard, type ArticleCardData } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

interface AuthorPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;

  const author = await prisma.author.findUnique({
    where: { slug },
  });

  if (!author) {
    return {
      title: "نویسنده یافت نشد",
    };
  }

  return {
    title: author.name,
    description: author.bio,
  };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { slug } = await params;

  const author = await prisma.author.findUnique({
    where: { slug },
    include: {
      articles: {
        where: { published: true },
        include: { author: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!author) {
    notFound();
  }

  const articles: ArticleCardData[] = author.articles.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt,
    category: item.category,
    coverColor: item.coverColor,
    dateLabel: item.dateLabel,
    readTime: item.readTime,
    author: {
      name: item.author.name,
      slug: item.author.slug,
    },
  }));

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span>/</span>
            <Link href="/articles">مقالات</Link>
            <span>/</span>
            <span>{author.name}</span>
          </nav>

          <div className="author-hero">
            <div className="author-avatar" aria-hidden="true">
              {author.avatarInitial}
            </div>
            <div>
              <h1>{author.name}</h1>
              <span className="author-role">{author.role}</span>
              <p>{author.bio}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>مقالات {author.name}</h2>
          </div>

          {articles.length > 0 ? (
            <div className="articles-grid">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>هنوز مقاله‌ای از این نویسنده منتشر نشده است.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
