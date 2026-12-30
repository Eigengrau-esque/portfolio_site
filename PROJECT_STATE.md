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

## Round 4 (Dec 30 to 31): glass, capsule nav, toolkit panels
- Header is a floating glass capsule with a pointer-following rim light, a sliding pill for hover and current section, and an Infra / Both / Soft switch that replaces the old bottom dock.
- Portrait sits in a fractured-glass frame (`src/components/Shard.astro`). Outline and cracks are original geometry. The face facet never moves; outer shards drift with the pointer and scatter on tap.
- Hero name has a cursor spotlight; the role line changes with the Interlock setting.
- Toolkit is three framed panels (Infrastructure, Across both, Software) with a tile per tool and a faint typographic glyph.
- Known: mobile Lighthouse performance 98 (LCP 2.3 s); Firefox and Safari untested, and backdrop-filter is the likeliest place for differences.
