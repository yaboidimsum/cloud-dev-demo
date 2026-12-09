# Typeface — decided from /proto/sf-pro (2026-12-09)

- Direction: the system face, so Apple devices render SF Pro (Text/Display switched by size)
- Stack: `-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` (`--font-sans`, `app/globals.css`)
- Windows gets Segoe UI and Android gets Roboto; the site no longer looks identical everywhere, by choice
- Heading tracking unchanged (h1 -0.015em, h2 -0.01em, h3 -0.005em)
- Inter's self-hosted woff2 removed: no font download, no swap re-wrap on slow connections
- SF Pro can't be self-hosted: Apple's licence allows it only for mockups of Apple-platform UI
- Rejected: Inter (kept the site identical everywhere, but cost 48 KB and a re-wrap when it swapped in)
- Rejected: SF Rounded headings via `ui-rounded` (Safari only, so most visitors would have seen plain SF Pro anyway)
