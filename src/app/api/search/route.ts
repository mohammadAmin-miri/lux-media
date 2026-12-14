import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/security";

const ONE_MINUTE_MS = 60 * 1000;

export async function GET(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`search:${ip}`, 30, ONE_MINUTE_MS);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های جستجو زیاد است.", results: [] },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const q = (request.nextUrl.searchParams.get("q")?.trim() ?? "").slice(
      0,
      100
    );

    if (q.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const articles = await prisma.article.findMany({
      where: {
        published: true,
        OR: [
          { title: { contains: q } },
          { excerpt: { contains: q } },
          { category: { contains: q } },
          { tags: { contains: q } },
        ],
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
      },
    });

    const results = articles.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      excerpt: item.excerpt,
      category: {
        name: item.category,
      },
    }));

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "خطا در جستجو", results: [] },
      { status: 500 }
    );
  }
}
