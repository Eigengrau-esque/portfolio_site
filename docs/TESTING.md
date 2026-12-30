# Testing report (30 Dec 2026)

Run against the production build with Playwright (Chromium 1243) and Lighthouse 13.9.1 on `localhost`.

| Check | Result |
|---|---|
| Horizontal overflow at 320, 360, 375, 390, 430, 768, 1024, 1280, 1366, 1440, 1920 px, 3 pages | None |
| Console errors and failed requests, all widths | None |
| Internal link crawl with the GitHub Pages base path (`/portfolio_site/`) | 3 pages, no 404s, PDF loads |
| Keyboard: slider arrows, tab order, visible focus, Escape closes menu | Pass |
| Drag the monogram, dock slider syncs with hero slider | Pass |
| Copy email: clipboard content and status message | Pass |
| Offline-sync demo: queue offline, flush on reconnect | Pass |
| Reduced motion: image wipes disabled | Pass |
| Lighthouse home, desktop and mobile preset | 100 / 100 / 100 / 100 (performance, accessibility, best practices, SEO). Mobile LCP 0.9 s, CLS 0, TBT 0 |

## Not tested

- Firefox and WebKit: not installed in this workspace.
- Real phones and tablets, and screen readers (NVDA, VoiceOver). Only automated accessibility checks and keyboard testing were done.
- Lighthouse against the deployed site and with real network conditions.
- Landscape orientation on phones, and 200% text zoom, were not examined.
- Jeffrey's reference site could not be opened (blocked by this workspace's network rules), so no reference audit was done.
