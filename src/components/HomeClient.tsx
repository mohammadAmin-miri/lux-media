"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { ArticleCard, type ArticleCardData } from "@/components/ArticleCard";

export interface HomeArticleItem extends ArticleCardData {
  featured?: boolean;
}

export interface HomeNewsItem {
  id: number;
  title: string;
  summary: string;
  dateLabel: string;
  timeAgo: string;
  category: string;
}

export interface HomeAuthorItem {
  id: number;
  slug: string;
  name: string;
  role: string;
  bio: string;
  avatarInitial: string;
}

interface HomeClientProps {
  articles: HomeArticleItem[];
  news: HomeNewsItem[];
  authors: HomeAuthorItem[];
}

export function HomeClient({ articles, news, authors }: HomeClientProps) {
  const { showToast } = useApp();
  const [selectedTopic, setSelectedTopic] = useState<string>("همه");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);

  const mainHeroArticle = useMemo(() => {
    if (articles.length === 0) return null;
    return articles.find((item) => item.featured) ?? articles[0];
  }, [articles]);

  const sideHeroArticles = useMemo(() => {
    if (!mainHeroArticle) return [];
    return articles
      .filter((item) => item.id !== mainHeroArticle.id)
      .slice(0, 3);
  }, [articles, mainHeroArticle]);

  const topics = useMemo(() => {
    const unique = Array.from(
      new Set(articles.map((item) => item.category).filter(Boolean))
    );
    return ["همه", ...unique];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    if (selectedTopic === "همه") return articles;
    return articles.filter((item) => item.category === selectedTopic);
  }, [articles, selectedTopic]);

  const handleNewsletterSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const trimmed = newsletterEmail.trim();

    if (!trimmed) {
      showToast("لطفاً ایمیل خود را وارد کنید");
      return;
    }

    setIsSubscribing(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        showToast(data?.error || data?.message || "خطا در عضویت خبرنامه");
        return;
      }

      setNewsletterEmail("");
      showToast(data?.message || "عضویت شما در خبرنامه با موفقیت ثبت شد");
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <>
      {mainHeroArticle && (
        <section className="editorial-hero">
          <div className="container">
            <div className="hero-grid">
              <article
                className="hero-main-card"
                style={{ background: mainHeroArticle.coverColor }}
              >
                <div className="hero-main-content">
                  <span className="article-cat">{mainHeroArticle.category}</span>
                  <h1>
                    <Link href={`/article/${mainHeroArticle.slug}`}>
                      {mainHeroArticle.title}
                    </Link>
                  </h1>
                  <p>{mainHeroArticle.excerpt}</p>
                  <div className="hero-meta">
                    <Link href={`/author/${mainHeroArticle.author.slug}`}>
                      {mainHeroArticle.author.name}
                    </Link>
                    <span>
                      {mainHeroArticle.dateLabel
                        ? `${mainHeroArticle.dateLabel} · `
                        : ""}
                      {mainHeroArticle.readTime}
                    </span>
                  </div>
                </div>
              </article>

              <div className="hero-side">
                {sideHeroArticles.map((item) => (
                  <article key={item.id} className="hero-side-card">
                    <span className="article-cat">{item.category}</span>
                    <h3>
                      <Link href={`/article/${item.slug}`}>{item.title}</Link>
                    </h3>
                    <div className="hero-side-meta">
                      <span>{item.author.name}</span>
                      <span>{item.readTime}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          {topics.length > 1 && (
            <div className="topic-pills" role="tablist" aria-label="فیلتر موضوعی">
              {topics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  role="tab"
                  aria-selected={selectedTopic === topic}
                  className={`pill${selectedTopic === topic ? " active" : ""}`}
                  onClick={() => setSelectedTopic(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          )}

          <div className="section-header">
            <h2>جدیدترین مقالات</h2>
            <Link href="/articles" className="section-link">
              مشاهده همه مقالات
            </Link>
          </div>

          {filteredArticles.length > 0 ? (
            <div className="articles-grid">
              {filteredArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>مقاله‌ای در این دسته‌بندی یافت نشد.</p>
            </div>
          )}
        </div>
      </section>

      {news.length > 0 && (
        <section className="news-section">
          <div className="container">
            <div className="section-header">
              <h2>اخبار کوتاه</h2>
              <Link href="/news" className="section-link">
                آرشیو اخبار
              </Link>
            </div>

            <div className="news-list">
              {news.map((item) => (
                <article key={item.id} className="news-item">
                  <div className="news-item-meta">
                    <span className="article-cat">{item.category}</span>
                    <span>
                      {item.dateLabel} · {item.timeAgo}
                    </span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="split-feature">
            <div className="feature-card">
              <span className="article-cat">خدمات تحریریه</span>
              <h3>خدمات رشد وبلاگ</h3>
              <p>
                استراتژی محتوا، سئو فنی و تولید مقالات مرجع برای برندها و
                استارتاپ‌هایی که به دنبال رشد ارگانیک و پایدار هستند.
              </p>
              <Link href="/services" className="btn-primary-sm">
                مشاهده خدمات
              </Link>
            </div>

            <div className="feature-card dark">
              <span className="article-cat">همکاری با ما</span>
              <h3>نویسنده ما شوید</h3>
              <p>
                تجربه‌ها، تحلیل‌ها و آموزش‌های تخصصی خود را در رسانه لوکس منتشر
                کنید و به هزاران خواننده حرفه‌ای دسترسی داشته باشید.
              </p>
              <Link href="/write-for-us" className="btn-primary-sm">
                ارسال درخواست نویسندگی
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="newsletter-box">
            <div>
              <h2>عضویت در خبرنامه رسانه لوکس</h2>
              <p>
                هفته‌ای یک بار گزیده بهترین مقالات، تحلیل‌ها و ابزارهای کاربردی
                را بدون هرزنامه در ایمیل خود دریافت کنید.
              </p>
            </div>
            <form
              className="newsletter-form"
              onSubmit={handleNewsletterSubmit}
            >
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="ایمیل خود را وارد کنید..."
                aria-label="ایمیل برای عضویت در خبرنامه"
                required
                disabled={isSubscribing}
              />
              <button
                type="submit"
                className="btn-primary-sm"
                disabled={isSubscribing}
              >
                {isSubscribing ? "در حال ثبت..." : "عضویت رایگان"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {authors.length > 0 && (
        <section className="authors-section">
          <div className="container">
            <div className="section-header">
              <h2>نویسندگان برگزیده</h2>
            </div>

            <div className="authors-grid">
              {authors.map((author) => (
                <Link
                  key={author.id}
                  href={`/author/${author.slug}`}
                  className="author-card"
                >
                  <div className="author-avatar" aria-hidden="true">
                    {author.avatarInitial}
                  </div>
                  <h3>{author.name}</h3>
                  <span className="author-role">{author.role}</span>
                  <p>{author.bio}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
