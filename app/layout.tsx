import type React from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./touches.css";
import BottomNavDock from "@/components/bottom-nav-dock";
import { getSearchIndex } from "@/lib/search-index";
import { ThemeProvider } from "@/context/theme-context";
import MotionProvider from "@/components/motion-provider";
import SiteFooter from "@/components/folder/site-footer";
import { AsciiOcean } from "@/components/ascii-ocean/ascii-ocean";
import Notch from "@/components/notch/notch";
import Friends from "@/components/notch/friends/friends";
import Everywhere from "@/components/claude-critters/everywhere/everywhere";
import Reactions from "@/components/claude-critters/reactions";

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
  twitter: {
    card: "summary_large_image",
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
    document.documentElement.style.colorScheme = theme;
    var tc = theme === 'dark' ? '#0e0e0d' : '#fafaf8';
    document.querySelectorAll('meta[name="theme-color"]').forEach(function(m) {
      m.setAttribute('content', tc);
    });
  } catch (e) {}
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const searchIndex = await getSearchIndex();
  return (
    <html
      lang="en"
      className="light"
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
            {/* Here, so it stays put from page to page. */}
            <Notch available entries={searchIndex} />
            <Friends entries={searchIndex} />
            <BottomNavDock searchIndex={searchIndex} />
            <Everywhere entries={searchIndex} />
            <Reactions />
            {/* With no footer to sit on, main clears the dock itself. */}
            <div className="flex min-w-0 flex-1 flex-col peer-data-dock:[&:not(:has(>footer))>main]:pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
              {/* Every page starts clear of the notch; Home leaves that room itself.
                  On Home, the booking menus open past main's end, over the footer. */}
              <main id="main-content" className="shrink-0 grow overflow-auto px-4 pt-14 pb-4 has-[[data-home]]:overflow-visible has-[[data-home]]:pt-0 md:px-6 md:pb-6 md:has-[[data-home]]:pt-6 lg:overflow-visible lg:px-8 lg:pb-8 lg:has-[[data-home]]:pt-8">
                <div className="mx-auto w-full max-w-[732px] px-4">
                  {children}
                </div>
              </main>
              <SiteFooter />
            </div>
          </div>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
