import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppHeader } from "@/components/AppHeader";
import { TabBar } from "@/components/TabBar";
import { Decor } from "@/components/ui";
import { THEME_BOOT } from "@/lib/theme";

export const metadata: Metadata = {
  title: "再試回避委員会",
  description: "授業資料から作ったまとめとクイズで、楽しく薬学の試験対策",
  appleWebApp: { capable: true, title: "再試回避委員会", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        {/* 画面が出る前に色を決める（白く光るのを防ぐ） */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="antialiased">
        <Decor />
        <AppHeader />
        <main className="mx-auto max-w-3xl px-4 pt-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">{children}</main>
        <TabBar />
      </body>
    </html>
  );
}
