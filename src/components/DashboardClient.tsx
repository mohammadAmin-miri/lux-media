"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SessionUser } from "@/lib/auth";
import { useApp } from "@/components/AppProvider";
import type { ArticleCardData } from "@/components/ArticleCard";

export interface DashboardPitchItem {
  id: number;
  topic: string;
  status: string;
  createdAtLabel: string;
}

interface DashboardClientProps {
  initialUser: SessionUser | null;
  initialPitches: DashboardPitchItem[];
  allArticles: ArticleCardData[];
}

type DashboardTab = "saved" | "drafts" | "profile";

const SAMPLE_PITCHES: DashboardPitchItem[] = [
  {
    id: -1,
    topic: "راهنمای جامع طراحی سیستم‌های دیزاین برای وب‌سایت‌های فارسی",
    status: "review",
    createdAtLabel: "نمونه پیش‌نویس",
  },
  {
    id: -2,
    topic: "مقایسه معماری رندرینگ در Next.js 15 برای مجلات آنلاین",
    status: "received",
    createdAtLabel: "نمونه پیش‌نویس",
  },
  {
    id: -3,
    topic: "اصول تایپوگرافی خوانا و بهینه‌سازی تجربه مطالعه در وب",
    status: "published",
    createdAtLabel: "نمونه پیش‌نویس",
  },
];

function getStatusMeta(status: string): { className: string; label: string } {
  const normalized = status.toLowerCase();
  if (normalized === "published" || normalized === "منتشرشده") {
    return { className: "status published", label: "منتشرشده" };
  }
  if (normalized === "review" || normalized === "در حال بررسی") {
    return { className: "status review", label: "در حال بررسی" };
  }
  return { className: "status received", label: "دریافت‌شده" };
}

export function DashboardClient({
  initialUser,
  initialPitches,
  allArticles,
}: DashboardClientProps) {
  const router = useRouter();
  const { user, setUser, bookmarkedIds, showToast } = useApp();

  const activeUser = user ?? initialUser;
  const [activeTab, setActiveTab] = useState<DashboardTab>("saved");
  const [nameInput, setNameInput] = useState(activeUser?.name ?? "");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (initialUser && !user) {
      setUser(initialUser);
    }
  }, [initialUser, user, setUser]);

  useEffect(() => {
    setNameInput(activeUser?.name ?? "");
  }, [activeUser?.name]);

  const savedArticles = useMemo(() => {
    if (bookmarkedIds.length === 0) return [];
    return allArticles.filter((article) => bookmarkedIds.includes(article.id));
  }, [allArticles, bookmarkedIds]);

  const displayedPitches = useMemo(() => {
    if (!activeUser || initialPitches.length === 0) {
      return SAMPLE_PITCHES;
    }
    return initialPitches;
  }, [activeUser, initialPitches]);

  const isShowingSamplePitches = !activeUser || initialPitches.length === 0;

  const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = nameInput.trim();

    if (!trimmedName || trimmedName.length < 2) {
      showToast("نام باید حداقل ۲ کاراکتر باشد.");
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: trimmedName }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        showToast(data?.error || "خطا در به‌روزرسانی پروفایل");
        return;
      }

      if (data?.user) {
        setUser(data.user);
      }
      showToast("نام پروفایل با موفقیت به‌روزرسانی شد.");
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
      showToast("با موفقیت از حساب کاربری خارج شدید.");
      router.push("/");
      router.refresh();
    } catch {
      showToast("خطا در خروج از حساب کاربری");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span>/</span>
            <span>پنل کاربری</span>
          </nav>
          <h1>
            {activeUser
              ? `خوش آمدید، ${activeUser.name || activeUser.email}`
              : "پنل کاربری"}
          </h1>
          <p>
            مدیریت مقالات ذخیره‌شده، وضعیت پیشنهادهای نویسندگی و تنظیمات حساب
            کاربری شما در رسانه لوکس.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="dash-tabs" role="tablist" aria-label="بخش‌های پنل کاربری">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "saved"}
              className={`dash-tab${activeTab === "saved" ? " active" : ""}`}
              onClick={() => setActiveTab("saved")}
            >
              ذخیره‌شده‌ها ({savedArticles.length.toLocaleString("fa-IR")})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "drafts"}
              className={`dash-tab${activeTab === "drafts" ? " active" : ""}`}
              onClick={() => setActiveTab("drafts")}
            >
              پیش‌نویس‌ها
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "profile"}
              className={`dash-tab${activeTab === "profile" ? " active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              پروفایل
            </button>
          </div>

          {activeTab === "saved" && (
            <div role="tabpanel" aria-label="مقالات ذخیره‌شده">
              {savedArticles.length > 0 ? (
                <div className="dash-list">
                  {savedArticles.map((article) => (
                    <article key={article.id} className="dash-item">
                      <div>
                        <h3>{article.title}</h3>
                        <p>
                          {article.author.name} · {article.readTime}
                        </p>
                      </div>
                      <Link
                        href={`/article/${article.slug}`}
                        className="btn-primary-sm"
                      >
                        مطالعه
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <h3>هنوز مقاله‌ای ذخیره نکرده‌اید</h3>
                  <p>
                    با کلیک روی آیکون نشان در کارت یا صفحه هر مقاله، می‌توانید
                    آن را برای مطالعه بعدی در این بخش ذخیره کنید.
                  </p>
                  <Link href="/articles" className="btn-primary-sm">
                    مشاهده مقالات
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === "drafts" && (
            <div role="tabpanel" aria-label="پیش‌نویس‌ها و پیشنهادهای مقاله">
              {isShowingSamplePitches && (
                <p style={{ marginBottom: "1rem", opacity: 0.8 }}>
                  {activeUser
                    ? "هنوز پیشنهادی ثبت نکرده‌اید. موارد زیر نمونه‌ای از وضعیت‌های بررسی تحریریه هستند:"
                    : "در حالت مهمان هستید. برای مشاهده پیشنهادهای واقعی خود وارد شوید:"}
                </p>
              )}

              <div className="dash-list">
                {displayedPitches.map((pitch) => {
                  const statusMeta = getStatusMeta(pitch.status);
                  return (
                    <article key={pitch.id} className="dash-item">
                      <div>
                        <h3>{pitch.topic}</h3>
                        <p>{pitch.createdAtLabel}</p>
                      </div>
                      <span className={statusMeta.className}>
                        {statusMeta.label}
                      </span>
                    </article>
                  );
                })}
              </div>

              <div style={{ marginTop: "1.5rem" }}>
                <Link href="/write-for-us" className="btn-primary-sm">
                  ارسال پیشنهاد مقاله جدید
                </Link>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div role="tabpanel" aria-label="پروفایل کاربری">
              {activeUser ? (
                <div style={{ maxWidth: "520px" }}>
                  <div className="form-field">
                    <label htmlFor="profile-email">ایمیل حساب کاربری</label>
                    <input
                      id="profile-email"
                      type="email"
                      value={activeUser.email}
                      disabled
                    />
                  </div>

                  <form onSubmit={handleSaveProfile}>
                    <div className="form-field">
                      <label htmlFor="profile-name">نام نمایشی</label>
                      <input
                        id="profile-name"
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="نام خود را وارد کنید"
                        disabled={isSavingProfile}
                        required
                      />
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: "0.75rem",
                        flexWrap: "wrap",
                        alignItems: "center",
                      }}
                    >
                      <button
                        type="submit"
                        className="btn-submit"
                        disabled={isSavingProfile}
                      >
                        {isSavingProfile ? "در حال ذخیره..." : "ذخیره تغییرات"}
                      </button>

                      <button
                        type="button"
                        className="btn-login"
                        onClick={() => void handleLogout()}
                        disabled={isLoggingOut}
                      >
                        {isLoggingOut ? "در حال خروج..." : "خروج از حساب"}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="empty-state">
                  <h3>کاربر مهمان</h3>
                  <p>
                    برای همگام‌سازی مقالات ذخیره‌شده، مدیریت پروفایل و پیگیری
                    پیشنهادهای نویسندگی وارد حساب کاربری خود شوید.
                  </p>
                  <Link href="/auth" className="btn-primary-sm">
                    ورود به حساب کاربری
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
