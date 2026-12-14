"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

interface SearchResultItem {
  id: number;
  slug: string;
  title: string;
  excerpt?: string | null;
  category?: {
    name: string;
    slug?: string;
  } | null;
}

const STUDIO_QUICK_TOOLS = [
  {
    title: "استودیو نگارش و ویرایش",
    description: "ایجاد، ویرایش و انتشار مقالات جدید در رسانه لوکس",
    href: "/studio",
  },
  {
    title: "میز کار تحریریه",
    description: "مدیریت پیش‌نویس‌ها، برچسب‌ها و زمان‌بندی انتشار",
    href: "/studio",
  },
];

export function SearchModal() {
  const { isSearchOpen, openSearch, closeSearch } = useApp();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isK = event.key.toLowerCase() === "k";
      if ((event.ctrlKey || event.metaKey) && isK) {
        event.preventDefault();
        if (isSearchOpen) {
          closeSearch();
        } else {
          openSearch();
        }
        return;
      }

      if (event.key === "Escape" && isSearchOpen) {
        event.preventDefault();
        closeSearch();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, openSearch, closeSearch]);

  useEffect(() => {
    if (isSearchOpen) {
      const frame = requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(frame);
    } else {
      setQuery("");
      setResults([]);
      setIsLoading(false);
      setHasSearched(false);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsLoading(false);
      setHasSearched(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          {
            method: "GET",
            signal: controller.signal,
          }
        );

        if (!res.ok) {
          setResults([]);
          setHasSearched(true);
          return;
        }

        const data = await res.json();
        const items: SearchResultItem[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : Array.isArray(data?.articles)
              ? data.articles
              : [];

        setResults(items);
        setHasSearched(true);
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setResults([]);
          setHasSearched(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isSearchOpen]);

  if (!isSearchOpen) return null;

  const trimmedQuery = query.trim();

  return (
    <div
      className="search-modal"
      role="dialog"
      aria-modal="true"
      aria-label="جستجو در رسانه لوکس"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeSearch();
        }
      }}
    >
      <div className="search-modal-box">
        <div className="search-modal-input-wrap">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در مقالات، موضوعات و نویسندگان..."
            aria-label="عبارت جستجو"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="بستن جستجو"
          >
            ESC
          </button>
        </div>

        <div className="search-modal-results">
          {trimmedQuery.length < 2 ? (
            <>
              {STUDIO_QUICK_TOOLS.map((tool) => (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="search-result-item"
                  onClick={closeSearch}
                >
                  <div>
                    <strong>{tool.title}</strong>
                    <p>{tool.description}</p>
                  </div>
                </Link>
              ))}
            </>
          ) : isLoading ? (
            <div className="search-result-item" aria-live="polite">
              در حال جستجو...
            </div>
          ) : results.length > 0 ? (
            results.map((item) => (
              <Link
                key={item.id}
                href={`/article/${item.slug}`}
                className="search-result-item"
                onClick={closeSearch}
              >
                <div>
                  <strong>{item.title}</strong>
                  {item.excerpt && <p>{item.excerpt}</p>}
                  {item.category?.name && <span>{item.category.name}</span>}
                </div>
              </Link>
            ))
          ) : hasSearched ? (
            <div className="search-result-item" aria-live="polite">
              نتیجه‌ای برای «{trimmedQuery}» یافت نشد.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
