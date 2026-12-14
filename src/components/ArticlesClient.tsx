"use client";

import React, { useMemo, useState } from "react";
import { ArticleCard, type ArticleCardData } from "@/components/ArticleCard";

export interface ArticlesListItem extends ArticleCardData {
  minutes: number;
}

interface ArticlesClientProps {
  articles: ArticlesListItem[];
}

type SortOption = "newest" | "shortest" | "longest";

export function ArticlesClient({ articles }: ArticlesClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = useMemo(() => {
    return Array.from(
      new Set(articles.map((item) => item.category).filter(Boolean))
    );
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = articles.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }

      if (normalizedQuery) {
        const inTitle = item.title.toLowerCase().includes(normalizedQuery);
        const inExcerpt = item.excerpt.toLowerCase().includes(normalizedQuery);
        if (!inTitle && !inExcerpt) return false;
      }

      return true;
    });

    if (sortBy === "shortest") {
      return [...filtered].sort((a, b) => a.minutes - b.minutes);
    }

    if (sortBy === "longest") {
      return [...filtered].sort((a, b) => b.minutes - a.minutes);
    }

    return filtered;
  }, [articles, selectedCategory, sortBy, searchQuery]);

  return (
    <section className="section">
      <div className="container">
        <div className="filter-bar">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="فیلتر بر اساس دسته‌بندی"
          >
            <option value="all">همه دسته‌ها</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="مرتب‌سازی مقالات"
          >
            <option value="newest">جدیدترین</option>
            <option value="shortest">کوتاه‌ترین مطالعه</option>
            <option value="longest">بلندترین مطالعه</option>
          </select>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در عنوان یا چکیده مقاله..."
            aria-label="جستجو در مقالات"
          />
        </div>

        {filteredArticles.length > 0 ? (
          <div className="articles-grid">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>مقاله‌ای یافت نشد</h3>
            <p>
              با تغییر دسته‌بندی یا عبارت جستجو می‌توانید مقالات دیگر را مشاهده
              کنید.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
