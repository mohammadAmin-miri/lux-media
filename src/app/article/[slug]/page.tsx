import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sanitizeArticleHtml } from "@/lib/security";
import { ArticleActions } from "@/components/ArticleActions";
import { ArticleCard, type ArticleCardData } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;

  const article = await prisma.article.findUnique({
    where: { slug },
    include: { author: true },
  });

  if (!article || !article.published) {
    return {
      title: "مقاله یافت نشد",
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;

  const article = await prisma.article.findUnique({
    where: { slug },
    include: { author: true },
  });

  if (!article || !article.published) {
    notFound();
  }

  const relatedDb = await prisma.article.findMany({
    where: {
      published: true,
      id: { not: article.id },
    },
    include: { author: true },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  const relatedArticles: ArticleCardData[] = relatedDb.map((item) => ({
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

  const tags = article.tags
    ? article.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

  return (
    <article className="article-single">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسیر صفحه">
          <Link href="/">خانه</Link>
          <span>/</span>
          <Link href="/articles">مقالات</Link>
          <span>/</span>
          <span>{article.title}</span>
        </nav>

        <div className="article-single-top">
          <span className="article-cat">{article.category}</span>
          <ArticleActions
            articleId={article.id}
            title={article.title}
            variant="top"
          />
        </div>

        <header className="article-single-header">
          <h1>{article.title}</h1>
          <p className="article-single-excerpt">{article.excerpt}</p>

          <div className="article-single-meta">
            <Link
              href={`/author/${article.author.slug}`}
              className="article-author-link"
            >
              <span className="author-avatar" aria-hidden="true">
                {article.author.avatarInitial}
              </span>
              <span>{article.author.name}</span>
            </Link>
            <span>
              {article.dateLabel ? `${article.dateLabel} · ` : ""}
              {article.readTime}
            </span>
          </div>
        </header>

        <div
          className="article-single-cover"
          style={{ background: article.coverColor }}
          aria-hidden="true"
        />

        <div
          className="article-body"
          dangerouslySetInnerHTML={{
            __html: sanitizeArticleHtml(article.content),
          }}
        />

        <ArticleActions
          articleId={article.id}
          title={article.title}
          variant="bottom"
        />

        {tags.length > 0 && (
          <div className="article-tags" aria-label="برچسب‌ها">
            {tags.map((tag) => (
              <span key={tag} className="pill">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {relatedArticles.length > 0 && (
          <section className="related">
            <div className="section-header">
              <h2>مقالات مرتبط</h2>
              <Link href="/articles" className="section-link">
                مشاهده همه
              </Link>
            </div>
            <div className="cards-3">
              {relatedArticles.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
