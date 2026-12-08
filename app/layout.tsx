import type React from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import BottomNavDock from "@/components/bottom-nav-dock";
import { ThemeProvider } from "@/context/theme-context";
import MotionProvider from "@/components/motion-provider";
import { AsciiOcean } from "@/components/ascii-ocean/ascii-ocean";

const inter = localFont({
  src: "./fonts/InterVariable-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0d" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://cloudev.netlify.app/"),
  title: {
    default: "Awan · iOS & Design Engineer",
    template: "%s · Awan",
  },
  description: "iOS and design engineer building native apps in SwiftUI and interfaces in React.",
  icons: {
    icon: "/favicon_io/favicon.ico",
  },
  openGraph: {
    title: "Awan · iOS & Design Engineer",
    description: "iOS and design engineer building native apps in SwiftUI and interfaces in React.",
    images: {
      url: "/open-graph.png",
      width: 1200,
      height: 630,
      alt: "Awan, iOS and Design Engineer",
    },
    type: "website",
  },
};

const themeInitScript = `
(function() {
  try {
    var match = document.cookie.match(/(?:^|; )color-theme=(light|dark)/);
    var saved = match ? match[1] : null;
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = saved || (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} light`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className="antialiased">
        {/* Theme init lives in <body>, not <head>: Netlify injects "\n<!-- hosted on Netlify -->\n"
            into <head>, and React 19 can't hydrate an inline <script> past that whitespace text node
            (error #418, then the whole page re-renders on the client). As the first thing in <body>
            it still runs before anything paints. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-zinc-900 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-zinc-50 dark:focus:bg-zinc-100 dark:focus:text-zinc-950"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <MotionProvider>
          {/* isolate: the ocean canvas (-z-10) paints over this background but under the page. */}
          <div className="isolate flex min-h-dvh bg-background text-foreground">
            <AsciiOcean />
            <BottomNavDock />
            <main
              id="main-content"
              className="flex-1 overflow-auto p-4 pt-0 peer-data-dock:pb-[calc(7rem+env(safe-area-inset-bottom,0px))] md:p-6 md:peer-data-dock:pb-[calc(7rem+env(safe-area-inset-bottom,0px))] lg:overflow-visible lg:p-8 lg:peer-data-dock:pb-[calc(7rem+env(safe-area-inset-bottom,0px))]"
            >
              <div className="mx-auto w-full max-w-[732px] px-4">
                {children}
              </div>
            </main>
          </div>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
