import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import { DEFAULT_THEME, THEME_STORAGE_KEY } from "@/constants/theme";
import { SITE_URL } from "@/constants/urls";
import { commitMono, geistMono } from "@/lib/fonts";
import { ThemeProvider } from "@/lib/theme";
import "./globals.css";

const siteName = "Effect Solutions";
const siteDescription =
  "Effect Solutions provides best practices and patterns for building resilient TypeScript applications with Effect.";

const themeInitializationScript = `
(function () {
  const storageKey = "${THEME_STORAGE_KEY}";
  const fallback = "${DEFAULT_THEME}";
  try {
    const stored = localStorage.getItem(storageKey);
    const theme = stored === "light" || stored === "dark" ? stored : fallback;
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  } catch {
    const root = document.documentElement;
    root.classList.add("dark");
    root.dataset.theme = fallback;
    root.style.colorScheme = fallback;
  }
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  keywords: [
    "Effect Solutions",
    "Effect",
    "TypeScript",
    "Functional Programming",
    "Resilient Systems",
    "Error Handling",
    "Best Practices",
  ],
  openGraph: {
    title: siteName,
    description: siteDescription,
    url: "/",
    siteName,
    images: [
      {
        url: "/og/home.png",
        width: 1200,
        height: 630,
        alt: siteName,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
    images: ["/og/home.png"],
    creator: "@kitlangton",
    site: "@kitlangton",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeInitializationScript }}
        />
        {process.env.NODE_ENV === "development" && (
          <Script
            src="//unpkg.com/react-grab/dist/index.global.js"
            crossOrigin="anonymous"
            strategy="beforeInteractive"
            data-enabled="true"
          />
        )}
      </head>
      <body
        className={`${commitMono.variable} ${geistMono.variable} antialiased bg-stone-50 text-stone-900 dark:bg-background dark:text-foreground`}
      >
        <ThemeProvider>
          {children}
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
