"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

export interface ArticleCardData {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  coverColor: string;
  dateLabel: string;
  readTime: string;
  author: {
    name: string;
    slug: string;
  };
}

interface ArticleCardProps {
  article: ArticleCardData;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const { bookmarkedIds, toggleBookmark } = useApp();
  const isSaved = bookmarkedIds.includes(article.id);

  return (
    <article className="article-card">
      <div
        className="article-cover"
        style={{ background: article.coverColor }}
      >
        <div className="article-cover-top">
          <span className="article-cat">{article.category}</span>
          <button
            type="button"
            className={`bookmark-btn${isSaved ? " saved" : ""}`}
            onClick={() => void toggleBookmark(article.id)}
            aria-label={isSaved ? "حذف از نشان‌شده‌ها" : "افزودن به نشان‌شده‌ها"}
            aria-pressed={isSaved}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill={isSaved ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="article-card-body">
        <h3 className="article-card-title">
          <Link href={`/article/${article.slug}`}>{article.title}</Link>
        </h3>

        <p className="article-card-excerpt">{article.excerpt}</p>

        <div className="article-card-footer">
          <Link href={`/author/${article.author.slug}`}>
            {article.author.name}
          </Link>
          <span>
            {article.dateLabel ? `${article.dateLabel} · ` : ""}
            {article.readTime}
          </span>
        </div>
      </div>
    </article>
  );
}
