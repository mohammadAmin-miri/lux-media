import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import type { ArticleCardData } from "@/components/ArticleCard";
import {
  DashboardClient,
  type DashboardPitchItem,
} from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پنل کاربری",
  description:
    "مدیریت مقالات ذخیره‌شده، پیش‌نویس‌ها و پروفایل کاربری در رسانه لوکس.",
};

export default async function DashboardPage() {
  const user = await getSessionUser();
  let allArticles: ArticleCardData[] = [];
  let initialPitches: DashboardPitchItem[] = [];

  try {
    const dbArticles = await prisma.article.findMany({
      where: { published: true },
      include: { author: true },
      orderBy: { createdAt: "desc" },
    });

    allArticles = dbArticles.map((item) => ({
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

    if (user) {
      const dbPitches = await prisma.writerPitch.findMany({
        where: {
          OR: [{ userId: user.id }, { email: user.email }],
        },
        orderBy: { createdAt: "desc" },
      });

      initialPitches = dbPitches.map((pitch) => ({
        id: pitch.id,
        topic: pitch.topic,
        status: pitch.status,
        createdAtLabel: new Intl.DateTimeFormat("fa-IR", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }).format(pitch.createdAt),
      }));
    }
  } catch (error) {
    console.error("DashboardPage data load error:", error);
  }

  return (
    <DashboardClient
      initialUser={user}
      initialPitches={initialPitches}
      allArticles={allArticles}
    />
  );
}
