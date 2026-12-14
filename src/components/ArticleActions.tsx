"use client";

import React from "react";
import { useApp } from "@/components/AppProvider";

interface ArticleActionsProps {
  articleId: number;
  title: string;
  variant?: "top" | "bottom";
}

export function ArticleActions({
  articleId,
  title,
  variant = "bottom",
}: ArticleActionsProps) {
  const {
    focusMode,
    toggleFocusMode,
    bookmarkedIds,
    toggleBookmark,
    showToast,
  } = useApp();

  const isSaved = bookmarkedIds.includes(articleId);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("لینک مقاله کپی شد");
    } catch {
      showToast("امکان کپی لینک وجود ندارد");
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      showToast("لینک مقاله برای اشتراک‌گذاری کپی شد");
    } catch {
      showToast("امکان اشتراک‌گذاری وجود ندارد");
    }
  };

  if (variant === "top") {
    return (
      <button
        type="button"
        className={`focus-btn${focusMode ? " active" : ""}`}
        onClick={toggleFocusMode}
        aria-pressed={focusMode}
      >
        {focusMode ? "خروج از حالت تمرکز" : "حالت تمرکز"}
      </button>
    );
  }

  return (
    <div className="article-actions">
      <button
        type="button"
        className={`action-btn${isSaved ? " active" : ""}`}
        onClick={() => void toggleBookmark(articleId)}
        aria-pressed={isSaved}
      >
        {isSaved ? "ذخیره‌شده در نشان‌ها" : "ذخیره مقاله"}
      </button>

      <button
        type="button"
        className="action-btn"
        onClick={() => void handleCopyLink()}
      >
        کپی لینک
      </button>

      <button
        type="button"
        className="action-btn"
        onClick={() => void handleShare()}
      >
        اشتراک‌گذاری
      </button>
    </div>
  );
}
