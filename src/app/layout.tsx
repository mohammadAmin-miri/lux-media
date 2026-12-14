import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { getSessionUser } from "@/lib/auth";
import { AppProvider } from "@/components/AppProvider";
import { ReadingProgress } from "@/components/ReadingProgress";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchModal } from "@/components/SearchModal";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "رسانه لوکس | مجله آموزشی و خبری",
    template: "%s | رسانه لوکس",
  },
  description:
    "رسانه لوکس؛ مجله آموزشی و خبری فارسی در حوزه فناوری، طراحی، کسب‌وکار و فرهنگ دیجیتال.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body>
        <a href="#main-content" className="skip-link">
          پرش به محتوای اصلی
        </a>
        <AppProvider initialUser={user}>
          <ReadingProgress />
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
          <SearchModal />
        </AppProvider>
      </body>
    </html>
  );
}
