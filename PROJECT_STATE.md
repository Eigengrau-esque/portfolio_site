# Project state (30 Dec 2026)

Branch `feat/portfolio-reimagined`, local commits only. Not pushed, not deployed. `main` and the live site are unchanged.

Round 2 (branch `feat/portfolio-polish`, preview only): breakage log, sloped toolkit, hero depth, slimmer auto-hiding control, keyboard shortcuts. Lighthouse re-run: 100 on all four categories (local).

Done: concept (Interlock), design system, home page, two case studies, 404, SEO metadata, sitemap, robots, OG image, docs.

Excluded on purpose: OpsProof and Parabola (owner: still in progress, will return when ready for showcase).

Open items
1. DONE (Dec 30): award confirmed as "1st Place Research Colloquium, SLSU Lucban, October 2026" plus "Best Capstone Project". Both are published.
2. DONE (Dec 30): teammates and faculty may appear in the event photos (confirmed by Adrian).
3. Previous creative pages (podcast, design, Party Vault samples) are not carried over. The old files are in git history on `main`.
4. Résumé still has the old student framing. Separate phase.
5. Firefox/WebKit and real-device testing.
6. Decide hosting: GitHub Pages (works now) or Vercel (name availability not verified).
7. About copy and the experience list are drafted from facts already stated by the owner. Owner to review.

## Round 4 (Dec 30 to 31): live network hero, capsule nav, toolkit panels
- Hero is a canvas network (`src/scripts/network.ts`): the portrait is the hub; nodes are real projects, tools and credentials, linked only where a real connection exists. Hover traces links near the cursor, a click sends a ping through the graph, clicking a project hub opens its case study. The Interlock dims the other side.
- Header is a floating capsule with a pointer-following rim light, a sliding pill, and an Infra / Both / Soft switch (replaces the bottom dock).
- Hero name has a cursor spotlight; the role line follows the Interlock setting. Scroll trace on the left edge (wide screens). Magnetic buttons.
- Toolkit is three framed panels with a tile per tool.
- The "What broke" section was cut at Adrian's request. Content is kept in `src/data/breaks.ts`.
- Glass portrait idea was tried and dropped (not wanted as a literal copy of the reference style).
- Known: Firefox and Safari untested. Mobile Lighthouse performance 99 (LCP 2.1 s).
