import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفاً ابتدا وارد حساب کاربری خود شوید" },
        { status: 401 }
      );
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: user.id },
      include: {
        article: {
          include: {
            author: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const bookmarkedIds = bookmarks.map((item) => item.articleId);
    const articles = bookmarks.map((item) => item.article);

    return NextResponse.json({ bookmarkedIds, articles });
  } catch (error) {
    console.error("Bookmarks GET error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت نشان‌شده‌ها" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return NextResponse.json(
        { error: "درخواست نامعتبر است" },
        { status: 403 }
      );
    }

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفاً ابتدا وارد حساب کاربری خود شوید" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const articleId = Number(body?.articleId);

    if (!Number.isInteger(articleId) || articleId <= 0) {
      return NextResponse.json(
        { error: "شناسه مقاله نامعتبر است" },
        { status: 400 }
      );
    }

    const article = await prisma.article.findFirst({
      where: { id: articleId, published: true },
      select: { id: true },
    });

    if (!article) {
      return NextResponse.json(
        { error: "مقاله مورد نظر یافت نشد" },
        { status: 404 }
      );
    }

    const existing = await prisma.bookmark.findFirst({
      where: {
        userId: user.id,
        articleId,
      },
    });

    if (existing) {
      await prisma.bookmark.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({ bookmarked: false });
    }

    await prisma.bookmark.create({
      data: {
        userId: user.id,
        articleId,
      },
    });

    return NextResponse.json({ bookmarked: true }, { status: 201 });
  } catch (error) {
    console.error("Bookmarks POST error:", error);
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی نشان‌شده‌ها" },
      { status: 500 }
    );
  }
}
