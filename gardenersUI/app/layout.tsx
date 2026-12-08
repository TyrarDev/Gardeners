import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Toaster from "@/components/ui/Toast";
import NetworkDynamicIsland from "@/components/ui/NetworkDynamicIsland";
import LayoutShell from "@/components/layouts/LayoutShell";
import QueryProvider from "@/providers/QueryProvider";
import ThemeApplier from "@/components/ThemeApplier";
import LanguageApplier from "@/components/LanguageApplier";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gardeners - Cửa hàng Nông Nghiệp & Vật Tư Trồng Cây",
  description: "Chuyên cung cấp hạt giống F1, đất sạch, giá thể, phân bón hữu cơ và dụng cụ làm vườn chính hãng."
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${inter.variable} ${inter.className} h-full antialiased`}
    >
      <head>
        <meta
          name="zalo-platform-site-verification"
          content="P-QaBhAI3oHJb9SSaeGG54-sbW-Zm4rJEJ8n"
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${inter.className} min-h-full flex flex-col bg-slate-50/50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100`}
      >
        <QueryProvider>
          <NetworkDynamicIsland />
          <Toaster />
          <ThemeApplier />
          <Suspense fallback={null}>
            <LanguageApplier />
            <LayoutShell>{children}</LayoutShell>
          </Suspense>
        </QueryProvider>
      </body>
    </html>
  );
}
