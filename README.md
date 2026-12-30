# Adrian Almacen: portfolio

Static portfolio built with Astro, plain CSS and a small dependency-free script. Branch: `feat/portfolio-reimagined`. The live site on `main` is untouched.

## Run locally (Windows 11, Node 20+)

```
npm install
npm run dev        # http://localhost:4321
npm run build      # output in dist/
npm run preview
```

GitHub Pages build (served from /portfolio_site/): `set BASE_PATH=/portfolio_site/ && npm run build`
Root domain (Vercel): `npm run build` and set `SITE_URL` to the final address.

## Concept: Interlock

The AA monogram is two letters: grey (infrastructure) and blue (software). The site is built on that split. A slider, or dragging the monogram itself, weights the whole page between the two. The toolkit and credentials fade toward the chosen side, and every toolkit entry names the project or certificate that proves it. Case-study pages carry the layer a project belongs to as a large single-colour mark.

Also on the page: a breakage log (ten real entries from the two projects' public logs), a toolkit that slopes diagonally like the letters, pointer depth in the hero (mouse only), and keyboard shortcuts `[` and `]` that move the control.

## Structure

```
src/data/        site.ts, projects.ts, toolkit.ts, credentials.ts, breaks.ts   (all content; edit here)
src/components/  Mark (logo as two layers), Interlock (slider), Header, Footer, CaseHero
src/pages/       index, work/smb-it-lab, work/ilicense, 404, sitemap.xml, robots.txt
src/scripts/     main.ts (menu, Interlock, reveal, copy, offline-sync demo)
src/styles/      tokens.css (design tokens), global.css
public/          brand/ (logo, portrait), img/ (optimised photos, screenshots), docs/ (resume)
```

Adding a project later (for example OpsProof or Parabola): add an entry to `projects.ts`, tools to `toolkit.ts`, and copy one of the two case-study pages.

## Design system

- Colour: ink `#0f1114`, surface `#15181c`, line `#2a2f36`, text `#eceef1` / `#b0b7c1` / `#8d95a1`. Accents come only from the logo: steel `#7b8794` and signal blue `#0055ff`. Text-safe tints `#a3aebb` and `#78a0ff`.
- Type: Archivo variable (display and UI, width axis 100 to 112), Newsreader variable (body), IBM Plex Mono (rare technical strings). All self-hosted through Fontsource, SIL OFL.
- Scale: 1.25 ratio, fluid with `clamp()`, see `tokens.css`. Body measure 62ch.
- Motion tokens: `--ease-out`, `--dur-1/2/3` (160, 320, 720 ms), `--stagger` 90 ms. Only opacity and transform animate. One choreographed entrance (hero), image wipes on scroll, and responses to user actions. `prefers-reduced-motion` disables all of it.

## Notes

- No backend, analytics, form or paid service. Contact is a mailto link plus copy-to-clipboard.
- The offline-sync demo on the iLicense page is labelled as an illustration of the design, not live data.
- Nothing from private repositories is used. See `docs/ASSETS.md` and `docs/TESTING.md`.
