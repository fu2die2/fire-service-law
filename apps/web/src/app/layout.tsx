import type { Metadata } from "next";
import { copy } from "@fire-service-law/laws";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: copy.appName,
    template: `%s | ${copy.appName}`,
  },
  description: "住んでいる場所を選び、消防法令の条文に基づいて質問できます。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full">
      <body className="flex min-h-full flex-col bg-stone-50 text-stone-900 antialiased">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
