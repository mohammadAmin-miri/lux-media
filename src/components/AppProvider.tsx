"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { SessionUser } from "@/lib/auth";

const BOOKMARKS_STORAGE_KEY = "lux_bookmarks";

interface AppContextValue {
  user: SessionUser | null;
  setUser: React.Dispatch<React.SetStateAction<SessionUser | null>>;
  refreshUser: () => Promise<void>;
  showToast: (message: string) => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  bookmarkedIds: number[];
  toggleBookmark: (articleId: number) => Promise<void>;
  focusMode: boolean;
  toggleFocusMode: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

interface AppProviderProps {
  children: React.ReactNode;
  initialUser?: SessionUser | null;
}

function readGuestBookmarks(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id > 0);
  } catch {
    return [];
  }
}

function writeGuestBookmarks(ids: number[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

export function AppProvider({ children, initialUser }: AppProviderProps) {
  const [user, setUser] = useState<SessionUser | null>(initialUser ?? null);
  const [toast, setToast] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([]);
  const [focusMode, setFocusMode] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = await res.json();
      setUser(data?.user ?? null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (initialUser === undefined) {
      void refreshUser();
    }
  }, [initialUser, refreshUser]);

  useEffect(() => {
    let cancelled = false;

    async function loadBookmarks() {
      if (!user) {
        if (!cancelled) {
          setBookmarkedIds(readGuestBookmarks());
        }
        return;
      }

      try {
        const res = await fetch("/api/bookmarks", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) {
          if (!cancelled) setBookmarkedIds([]);
          return;
        }
        const data = await res.json();
        if (cancelled) return;

        if (Array.isArray(data)) {
          const ids = data
            .map((item) =>
              typeof item === "number" ? item : Number(item?.articleId ?? item?.id)
            )
            .filter((id) => Number.isInteger(id) && id > 0);
          setBookmarkedIds(ids);
        } else if (Array.isArray(data?.bookmarkedIds)) {
          setBookmarkedIds(
            data.bookmarkedIds
              .map((id: unknown) => Number(id))
              .filter((id: number) => Number.isInteger(id) && id > 0)
          );
        } else if (Array.isArray(data?.bookmarks)) {
          const ids = data.bookmarks
            .map((item: { articleId?: number; id?: number }) =>
              Number(item?.articleId ?? item?.id)
            )
            .filter((id: number) => Number.isInteger(id) && id > 0);
          setBookmarkedIds(ids);
        } else {
          setBookmarkedIds([]);
        }
      } catch {
        if (!cancelled) setBookmarkedIds([]);
      }
    }

    void loadBookmarks();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const toggleBookmark = useCallback(
    async (articleId: number) => {
      if (!Number.isInteger(articleId) || articleId <= 0) return;

      const currentlyBookmarked = bookmarkedIds.includes(articleId);

      if (!user) {
        const nextIds = currentlyBookmarked
          ? bookmarkedIds.filter((id) => id !== articleId)
          : [...bookmarkedIds, articleId];
        setBookmarkedIds(nextIds);
        writeGuestBookmarks(nextIds);
        showToast(
          currentlyBookmarked
            ? "از نشان‌شده‌ها حذف شد"
            : "به نشان‌شده‌ها اضافه شد"
        );
        return;
      }

      const optimisticIds = currentlyBookmarked
        ? bookmarkedIds.filter((id) => id !== articleId)
        : [...bookmarkedIds, articleId];
      setBookmarkedIds(optimisticIds);

      try {
        const res = await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ articleId }),
        });

        if (!res.ok) {
          setBookmarkedIds(bookmarkedIds);
          showToast("خطا در به‌روزرسانی نشان‌شده‌ها");
          return;
        }

        const data = await res.json().catch(() => null);
        const isNowBookmarked =
          typeof data?.bookmarked === "boolean"
            ? data.bookmarked
            : !currentlyBookmarked;

        setBookmarkedIds((prev) => {
          const exists = prev.includes(articleId);
          if (isNowBookmarked && !exists) return [...prev, articleId];
          if (!isNowBookmarked && exists)
            return prev.filter((id) => id !== articleId);
          return prev;
        });

        showToast(
          isNowBookmarked
            ? "به نشان‌شده‌ها اضافه شد"
            : "از نشان‌شده‌ها حذف شد"
        );
      } catch {
        setBookmarkedIds(bookmarkedIds);
        showToast("خطا در ارتباط با سرور");
      }
    },
    [bookmarkedIds, showToast, user]
  );

  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const toggleFocusMode = useCallback(() => {
    setFocusMode((prev) => !prev);
  }, []);

  useEffect(() => {
    if (focusMode) {
      document.body.classList.add("focus-mode");
    } else {
      document.body.classList.remove("focus-mode");
    }
    return () => {
      document.body.classList.remove("focus-mode");
    };
  }, [focusMode]);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        refreshUser,
        showToast,
        isSearchOpen,
        openSearch,
        closeSearch,
        bookmarkedIds,
        toggleBookmark,
        focusMode,
        toggleFocusMode,
      }}
    >
      {children}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return ctx;
}
