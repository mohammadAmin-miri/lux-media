import React from "react";
import { prisma } from "@/lib/prisma";
import {
  HomeClient,
  type HomeArticleItem,
  type HomeAuthorItem,
  type HomeNewsItem,
} from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let articles: HomeArticleItem[] = [];
  let news: HomeNewsItem[] = [];
  let authors: HomeAuthorItem[] = [];

  try {
    const [dbArticles, dbNews, dbAuthors] = await Promise.all([
      prisma.article.findMany({
        where: { published: true },
        include: { author: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.newsItem.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.author.findMany({
        orderBy: { id: "asc" },
      }),
    ]);

    articles = dbArticles.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      excerpt: item.excerpt,
      category: item.category,
      coverColor: item.coverColor,
      dateLabel: item.dateLabel,
      readTime: item.readTime,
      featured: item.featured,
      author: {
        name: item.author.name,
        slug: item.author.slug,
      },
    }));

    news = dbNews.map((item) => ({
      id: item.id,
      title: item.title,
      summary: item.summary,
      dateLabel: item.dateLabel,
      timeAgo: item.timeAgo,
      category: item.category,
    }));

    authors = dbAuthors.map((item) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      role: item.role,
      bio: item.bio,
      avatarInitial: item.avatarInitial,
    }));
  } catch (error) {
    console.error("HomePage data load error:", error);
  }

  return <HomeClient articles={articles} news={news} authors={authors} />;
}
