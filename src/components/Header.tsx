"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/AppProvider";

const NAV_LINKS = [
  { href: "/articles", label: "مقالات" },
  { href: "/news", label: "اخبار" },
  { href: "/services", label: "خدمات" },
  { href: "/studio", label: "استودیو" },
  { href: "/about", label: "درباره ما" },
];

export function Header() {
  const pathname = usePathname();
  const { user, openSearch } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="logo">
            رسانه<span>لوکس</span>
          </Link>

          <nav className="nav-main" aria-label="ناوبری اصلی">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={isActive(item.href) ? "active" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={openSearch}
              aria-label="جستجو"
              title="جستجو (Ctrl+K)"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>

            <Link
              href={user ? "/dashboard" : "/auth"}
              className="btn-login"
            >
              {user ? "پنل کاربری" : "ورود"}
            </Link>

            <Link href="/write-for-us" className="btn-primary-sm">
              نویسنده شوید
            </Link>

            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-label={drawerOpen ? "بستن منو" : "باز کردن منو"}
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {drawerOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-drawer"
        className={`drawer${drawerOpen ? " open" : ""}`}
        aria-hidden={!drawerOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setDrawerOpen(false);
          }
        }}
      >
        <div className="drawer-panel" role="dialog" aria-modal="true" aria-label="منوی موبایل">
          <div className="drawer-header">
            <Link
              href="/"
              className="logo"
              onClick={() => setDrawerOpen(false)}
            >
              رسانه<span>لوکس</span>
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setDrawerOpen(false)}
              aria-label="بستن منو"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <nav className="drawer-nav" aria-label="ناوبری موبایل">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={isActive(item.href) ? "active" : undefined}
                onClick={() => setDrawerOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className={isActive("/contact") ? "active" : undefined}
              onClick={() => setDrawerOpen(false)}
            >
              تماس با ما
            </Link>
          </nav>

          <div className="drawer-actions">
            <button
              type="button"
              className="btn-login"
              onClick={() => {
                setDrawerOpen(false);
                openSearch();
              }}
            >
              جستجو
            </button>
            <Link
              href={user ? "/dashboard" : "/auth"}
              className="btn-login"
              onClick={() => setDrawerOpen(false)}
            >
              {user ? "پنل کاربری" : "ورود"}
            </Link>
            <Link
              href="/write-for-us"
              className="btn-primary-sm"
              onClick={() => setDrawerOpen(false)}
            >
              نویسنده شوید
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
