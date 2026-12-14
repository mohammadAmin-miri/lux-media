"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";

export default function NotFound() {
  const router = useRouter();
  const { openSearch } = useApp();
  const [searchValue, setSearchValue] = useState("");

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (searchValue.trim()) {
      router.push("/articles");
    } else {
      openSearch();
    }
  };

  return (
    <section className="not-found">
      <div className="container">
        <div className="not-found-code" aria-hidden="true">
          ۴۰۴
        </div>
        <h1>صفحه‌ای که دنبالش بودید اینجا نیست</h1>
        <p>
          ممکن است آدرس صفحه تغییر کرده باشد یا مطلب مورد نظر شما حذف شده باشد.
          می‌توانید در مقالات جستجو کنید یا به صفحه اصلی برگردید.
        </p>

        <form
          onSubmit={handleSearchSubmit}
          style={{
            display: "flex",
            gap: "0.5rem",
            maxWidth: "460px",
            margin: "1.5rem auto",
          }}
        >
          <input
            type="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="جستجو در مقالات رسانه لوکس..."
            aria-label="جستجو در مقالات"
            style={{ flex: 1 }}
          />
          <button
            type="button"
            className="btn-login"
            onClick={openSearch}
          >
            جستجوی سریع
          </button>
          <button type="submit" className="btn-primary-sm">
            مشاهده مقالات
          </button>
        </form>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "0.75rem",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="btn-login"
            onClick={() => router.back()}
          >
            بازگشت به صفحه قبل
          </button>
          <Link href="/" className="btn-primary-sm">
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </section>
  );
}
