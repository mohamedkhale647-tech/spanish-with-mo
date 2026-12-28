# Font Optimization Plan — Spanish with Mo (plan only, no implementation)

**Date:** 2026-12-28 Africa/Cairo
**Branch:** `phase1-performance-diagnosis` (documentation only; base `main` @ `86a92fb4e7e7a03b8a9139723351752be9292cdb`, diagnosis commit `9fe15766c87c9e36cbc86d659dcce1bc883befbb`)
**Status:** Awaiting Mohamed's approval. Nothing in this plan is implemented.
**Scope honored:** this file is the only change. No HTML, CSS, JS, font, image, app, dependency, Cloudflare, Firebase, DNS, DB, or production change; no merge to `main`.

**Read first:** `AGENTS.md` (identity: Newsreader/Archivo; rules 50–54), `docs/SWM-PRODUCT-AND-ENGINEERING-SPEC.md` (draft: no new typography system without owner approval; performance claims need same-route before/after comparison), `docs/PERFORMANCE-DIAGNOSIS-PHASE-1.md`, `docs/panel-contract.md`, `docs/DESIGN_SYSTEM.md`, `docs/PERFORMANCE_BUDGET.md`, `.github/skills/spanish-with-mo-ux/SKILL.md`.

**Method / evidence:** static inventory of the repo snapshot at the base above (219 HTML/CSS/JS/MD/JSON/SVG files scanned; `font-family` declarations extracted, base64 payloads excluded from text counts) plus the live measurements already recorded in Phase 1. No browser was available, so which faces a real browser downloads/decodes per page is **not verified** — see §7.

---

## 1. Executive answer

Two font systems run in parallel and overlap:

1. **Self-hosted base64 bundles** — `assets/fonts.css` (1,433,923 B disk, ~1.07 MB brotli transfer, render-blocking, 30 `@font-face`) on only 4 pages, and `assets/fraunces.css` (446,479 B, 6 faces) on 1 page.
2. **Google Fonts** — `assets/swm-type.css` (linked by 69 HTML pages) `@import`s Newsreader + Archivo + IBM Plex Sans Arabic; the 7 B1.1 session pages (S1–S5, S7, S8) additionally link a near-identical Google Fonts URL directly in HTML.

The approved identity (Archivo body / Newsreader headings / IBM Plex Sans Arabic for Arabic) is delivered **only** by Google Fonts. The 1.43 MB bundle contains **none** of Archivo or Newsreader; of its 5 families, 3 (Literata, Spectral, Noto Naskh Arabic, ~647 KB decoded, ~60%) have no matching `font-family` use on the pages that load it, Inter is overridden by `!important` rules in `swm-type.css`, and IBM Plex Sans Arabic duplicates the Google delivery. Removing the bundle links (after visual verification) is therefore the single largest, lowest-identity-risk saving available: measured −~1.07 MB transfer on the homepage cold load (Phase 1 §2, §4).

## 2. Inventory — every family, weight, style, file, selector, page

### 2.1 Self-hosted bundles (base64 `data:font/woff2`, all `font-display: swap`, all with `unicode-range`)

`assets/fonts.css` — 1,433,923 B disk; gzip 1,081,109 B; live brotli ~1,070,000 B (Phase 1, 4 samples). Linked by exactly 4 pages: `index.html`, `es/videos/index.html`, `es/creditos/index.html`, `es/test-nivel.html`.

| Family | Faces | Weights / styles | Subsets | Decoded woff2 (approx.) |
|---|---|---|---|---|
| IBM Plex Sans Arabic | 12 | 300/400/500/600 normal | arabic, latin-ext, latin ×4 | ~287 KB |
| Inter (variable) | 2 | 300–600 normal | latin-ext, latin | ~133 KB |
| Literata (variable) | 4 | 400–700 normal, 400–600 italic | latin-ext, latin | ~317 KB |
| Spectral | 10 | 300/400/500/600 normal, 400 italic | latin-ext, latin | ~216 KB |
| Noto Naskh Arabic (variable) | 2 | 400–700 normal | arabic, latin | ~114 KB |

`assets/fraunces.css` — 446,479 B disk (~338 KB gzip), 6 faces: Fraunces 400 italic, 400 normal, 500 normal × latin-ext/latin (~334 KB decoded). Linked by exactly 1 page: `es/creditos/index.html` (which also loads `fonts.css`, so that page carries both bundles, ~1.88 MB disk of font CSS).

Note: with `data:` URIs, `unicode-range` does **not** save transfer — the whole CSS file downloads and parses before first paint regardless of which glyphs the page uses (Phase 1 §2.3).

### 2.2 Google Fonts (the identity system)

`assets/swm-type.css` (3,118 B; linked by 69 HTML pages) line 2:

```
@import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400;1,6..72,600&family=Archivo:wght@400;500;600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap');
```

Selectors it drives (all `!important`): `html body` and `html body *:not(code):not(pre):not(kbd)` → `'Archivo','IBM Plex Sans Arabic',system-ui`; headings `h1,h2,h3,.title,.heading,.hero h1,.kpi b,[class*="title"]…` → `'Newsreader',Georgia,serif` weight 600; `[dir=rtl],[lang=ar]` and descendants → `'IBM Plex Sans Arabic','Archivo',system-ui`. CSS vars: `--serif/--font-display` Newsreader, `--sans/--font-reading` Archivo, `--font-arabic` IBM Plex Sans Arabic.

Duplicate Google request: `es/clase/b11-s01…s05,s07,s08/index.html` (7 session pages) each link the same three families directly (Newsreader without 500, IBM Plex Sans Arabic 400;600 only) **and** load `swm-type.css` via the theme chain — two Google Fonts CSS requests for overlapping faces on those pages. S6 does not link Google Fonts directly.

### 2.3 Named in CSS but never delivered (fallback-only today)

| Family named | Where (selectors/files) | Delivered? | Actual rendering today |
|---|---|---|---|
| Fraunces | `index.html`, `es/videos`, `es/creditos` headings (`Fraunces,Georgia,serif`, 15 declarations); `app/student.css` h1/h2 | Only on `es/creditos` (fraunces.css) | Newsreader (via swm-type `!important`) or Georgia fallback |
| Inter | `app/student.css` body, `app/index.html`, `app/acceso`, `app/herramientas`, `assets/swm-theme.css:413`, teacher/student shells (10+ declarations `Inter,system-ui…`) | Only inside fonts.css (4 pages, none of them app pages) | system-ui on app/student/teacher pages |
| Cairo | `app/student.css` h1/h2, `.kpi b` | Nowhere | Inter→system-ui fallback (then Fraunces rule below it wins for h1/h2) |
| Noto Sans Arabic | `es/expresiones/index.html` `.gar/.lab/.expr/.tr` (Arabic expressions) | Nowhere | Segoe UI/Tahoma/system Arabic fallback |
| Georgia / system-ui / Segoe UI / Tahoma | Fallback stacks site-wide | System fonts | Intended fallbacks; keep |

### 2.4 Actual usage evidence (declarations, base64 excluded)

- `Newsreader,serif` 108 declarations + `var(--serif)` 102 (sessions); `Newsreader,Georgia,serif` 13. Headings/KPI numbers.
- `"IBM Plex Sans Arabic",sans-serif` 42 (sessions, Arabic blocks); RTL rules in `swm-theme.css:61,230`, `swm-panel.css`, `swm-grammar-context.css`.
- `Archivo,system-ui,sans-serif` 14 + `var(--sans)` 15 + brand/menu/footer in `swm-theme.css:212,214,242`.
- `Fraunces,Georgia,serif` 15 (homepage/videos/creditos inline CSS) — overridden by swm-type `!important` where both load.
- `Inter,system-ui,sans-serif` 10 — no delivery on those pages (see 2.3).
- Literata: 0 usage declarations outside `fonts.css` and one variable in the old `app/assets/style.20261202T203000Z-foot57.css`. Spectral: 0 outside `fonts.css`. Noto Naskh Arabic: 0 outside `fonts.css`.
- Weights declared site-wide: 800 ×289, 700 ×477, 600 ×116, 400 ×29, 500 ×15, 300 ×7, plus 650/750/850 ×13 (variable-font territory). Italic: 11 declarations.
- Arabic content: 14 HTML pages contain Arabic glyphs (sessions' «بالعربي» blocks, expresiones, homepage AR). Glyph set observed includes ة ى إ أ آ ؤ ئ ء ـ (tatweel) ّ ً َ ِ ، ؟ ؛ and Arabic-Indic digits ٠١٢٣٤٦٧٨ — any subsetting must retain these plus full Arabic presentation/shaping (see §5).
- Spanish/Latin glyphs observed: á é í ó ú ñ ü-class accents, Á É Í Ó Ú Ñ, ¡ ¿ « » · ª © — latin subset suffices; latin-ext is needed only if future content adds e.g. ā/č; keeping latin-ext is cheap insurance, dropping it is a content-freeze decision for Mohamed.

### 2.5 Pages/components summary

| Surface | Font delivery today | Identity actually rendered |
|---|---|---|
| Homepage `index.html` | fonts.css (1.43 MB) + swm-type Google | Archivo/Newsreader/Plex Arabic (Google); bundle unused/duplicated |
| `es/videos`, `es/test-nivel` | fonts.css + theme/type chain | Same as homepage |
| `es/creditos` | fonts.css + fraunces.css | Fraunces available here only |
| Login / forgot-password | swm-type Google (no bundle) | Archivo/Newsreader/Plex Arabic ✔ |
| Student panel (`panel/`, perfil, mis-tareas…) | student.css (Inter/Cairo/Fraunces named, none delivered) + type chain on some | Mixed system-ui / Archivo — inconsistent |
| Teacher panel (`app/profesor`, alumnos, calendario…) | swm-type on some, contract CSS on others; teacher-shell Newsreader KPI | Mostly Archivo/Newsreader; Inter named in places, undelivered |
| Sessions S1–S8 | Google direct (7) + type chain; S6 type chain only | Newsreader/Archivo/Plex Arabic ✔ |
| Expresiones | Noto Sans Arabic named, undelivered | System Arabic fallback |

## 3. Duplication / overlap (with evidence)

1. **IBM Plex Sans Arabic ×2 deliveries** on the 4 bundle pages: base64 in fonts.css (300–600) + Google via swm-type (400/600/700). Same family, different weights; browser picks per weight/unicode-range — unpredictable which source renders a given Arabic string.
2. **Google Fonts ×2 requests** on 7 session pages (direct `<link>` + `@import` in swm-type.css), overlapping families/weights.
3. **Serif identity ×3 names**: Newsreader (delivered, approved), Fraunces (named on homepage/videos, delivered only on creditos), Literata+Spectral (delivered in bundle, never named). Only Newsreader renders.
4. **Sans identity ×3 names**: Archivo (delivered, approved), Inter (named in app/student, delivered only in bundle pages that don't use it), Cairo (named, never delivered).
5. **Arabic identity ×3 names**: IBM Plex Sans Arabic (delivered ×2), Noto Naskh Arabic (bundle only, unused), Noto Sans Arabic (named in expresiones, undelivered).

## 4. Proposed changes (none applied; approval required per step)

Ordered by impact ÷ risk. Identity is preserved in every step: Archivo / Newsreader / IBM Plex Sans Arabic, same palette, same layout rules.

| # | Proposal | Files touched (future) | Measured basis | Risk |
|---|---|---|---|---|
| F1 | Remove `fonts.css` `<link>` from homepage, `es/videos`, `es/test-nivel` (keep file in repo until F5) | 3 HTML heads | −~1.07 MB brotli transfer + render-blocking removal on homepage (Phase 1 measured); videos/test-nivel same file, transfer not separately measured | Low–medium: Arabic/heading visual check required (§6) |
| F2 | `es/creditos`: decide Fraunces vs Newsreader with Mohamed; then remove the losing bundle link(s) | `es/creditos/index.html` | Up to −1.88 MB disk font CSS on that page (transfer not measured) | Medium: only page where Fraunces truly renders; visual identity call is Mohamed's |
| F3 | Replace Google `@import` in swm-type.css with `<link rel="preconnect">` + stylesheet link in page heads (or one shared head include pattern); remove duplicate direct Google links from 7 session pages, keeping the union of weights actually used | `assets/swm-type.css`, 7 session HTML, page heads | Removes one render-blocking chain hop (HTML→CSS→Google CSS→woff2); Google CSS was 522 B in Phase 1 proxy; woff2 transfer per page **not measured** | Low: must keep `display=swap`, same families/weights |
| F4 | Trim Google weights to used set: Archivo 400/600/700/800 (500 ×15 declarations — verify before dropping), Newsreader 400/600/700 + italic 400/600 (500 only via swm-type), Plex Arabic 400/600/700. Keep latin + arabic subsets; latin-ext decision with Mohamed | Google URL(s) | Fewer woff2 files available to download; actual saving depends on per-page usage — **estimate only, not measured** | Low–medium: synthetic-bold/faux-weight risk if a used weight is dropped (800 is heavily used — keep) |
| F5 | After F1/F2 verified live: delete `assets/fonts.css` and (if F2 says so) `assets/fraunces.css` from repo in the same change that removes last reference | 2 asset files | Repo/deploy size −1.88 MB; no user impact if truly unreferenced (verify with search + live 404 check after) | Needs Mohamed deletion approval |
| F6 | Fix undelivered names so code says what renders: student.css Inter/Cairo/Fraunces → Archivo/Newsreader stacks; expresiones Noto Sans Arabic → IBM Plex Sans Arabic stack | `app/student.css`, `es/expresiones/index.html`, app shells | No transfer change; removes silent fallback inconsistency student vs teacher | Medium: student panel headings/KPI will visibly change font — screenshot approval |
| F7 | Optional later: self-host the 3 identity families as separate subsetted woff2 files (latin, arabic) with `unicode-range`, `font-display: swap`, long-cache versioned URLs; preload only Archivo 400 + Newsreader 600 on homepage | New `assets/fonts/*.woff2`, swm-type.css | Removes Google dependency/chain; size **not estimated** until subsets are built and measured | Medium: subsetting Arabic incorrectly breaks shaping (§5); only with §6 glyph tests |

Explicitly **not** proposed: new families, new typography system, variable-font axes beyond current, icon fonts, or any change to session content/layout.

## 5. Risks

- **Arabic shaping/joining:** Arabic letters join contextually; any subsetting (F7) or family swap (F6 expresiones) must preserve full Arabic block + presentation forms handling by the browser shaper, tatweel (ـ), shadda/tanwin (ّ ً), hamza forms (إ أ آ ؤ ئ), ة/ى, Arabic-Indic digits, and RTL punctuation (، ؟ ؛). A subset missing a glyph silently falls back per-character → mixed-font Arabic, broken joins visually. Mitigation: glyph-coverage test string (§6) rendered before/after; never subset Arabic by hand-picked letters.
- **Fallback layout shift:** Archivo/Newsreader vs system-ui/Georgia metrics differ; removing bundle (F1) should not shift anything (bundle families don't render), but F3/F4/F6 can cause FOUT/CLS if weights change. `display=swap` already set; keep it. Watch heading wrap at 390 px, KPI numbers, sidebar labels, session step pills.
- **Weight rendering:** 800 is used 289 times; dropping Archivo 800 or Plex Arabic 700 would synthesize faux bold (blurrier Arabic especially). Newsreader headings are forced weight 600 by swm-type; keep 600. Variable Inter/Literata removal is safe only because they don't render.
- **Pages that will visibly change:** creditos (F2, Fraunces), student panel + expresiones (F6). Homepage/videos/test-nivel should **not** visibly change under F1 — if they do, that proves a bundle family was rendering somewhere and the step fails (§6).
- **Missing-glyph prevention:** before any step, freeze a test string: Spanish `áéíóúñüÁÉÍÓÚÑ¡¿«»·ª©` + Arabic `العربية ةىإأآؤئءـًَِّ،؟؛٠١٢٣٤٥٦٧٨٩` + digits/punctuation; screenshot it in each surface; any tofu (□) or per-character fallback = fail.
- **Cache correctness:** asset URLs are versioned (`?v=…`) but served `no-cache, must-revalidate` (Phase 1); font steps must bump versions where URLs change, or Mohamed's screen may keep the old CSS ("todo sale igual" failure mode).

## 6. Verification protocol (for the future implementation, per step)

Surfaces: homepage `/`, login `/login/`, student panel (authenticated, Mohamed or test account), teacher panel `/app/profesor/` (authenticated), plus the specific page a step touches (videos/test-nivel/creditos/expresiones/session S6 + one of S1–S5).

For each surface, before and after, same conditions:
1. **Viewports:** 390×844 and 1440×900; day and night; ES and AR (RTL) where the surface supports it.
2. **Screenshots:** full-page + header/hero or panel top; side-by-side diff reviewed by Mohamed — his visual confirmation is the gate.
3. **Console/network:** zero new console errors; network log lists every font request (URL, status, transfer bytes, cache status); confirm no `fonts.css`/`fraunces.css` request after F1/F2, exactly one Google Fonts CSS request after F3.
4. **Transfer size:** cold-cache total transfer per surface (browser network total or curl proxy, labeled which); homepage must drop by ~1.07 MB under F1 (measured baseline Phase 1 §4).
5. **Glyph test:** §5 test string visible, correctly shaped/joined Arabic, no tofu, accents present.
6. **Layout:** no horizontal scroll/clipping at 390, no heading/KPI/sidebar wrap regressions vs before screenshots.

**Pass/fail criteria (proposed thresholds, to be confirmed by Mohamed before implementation — these are targets, not results):**
- PASS: transfer reduction within 10% of the measured prediction for F1; zero visual diff on homepage/videos/test-nivel except font-loading timing; zero tofu; zero new console errors; Arabic shaping identical in screenshots.
- FAIL (stop, revert step): any visible font change on a surface predicted unchanged; any tofu/mixed Arabic; any new console/network error; transfer not reduced as predicted; Mohamed does not approve screenshots.
- Lighthouse/Web Vitals: still not measured (Phase 1 §3: PSI 429, no local Chrome). If Mohamed approves an environment with Chrome, record LCP/CLS/INP mobile+desktop before/after on the 4 surfaces; until then, no Web Vitals claim is made.

## 7. Expected impact — measured vs estimate (kept separate)

**Measured (Phase 1, live):** fonts.css ~1,070,000 B brotli transfer, render-blocking, on homepage cold load; homepage cold transfer ~1.35 MB total, fonts.css ~79%; at 1.6 Mbps throttling that file alone is ~5.35 s of download. F1 removes exactly that request from 3 pages.

**Derived from repo (arithmetic, not live-measured):** bundle decoded payloads per family (§2.1); creditos carries both bundles (1,880,402 B disk); Literata+Spectral+Noto Naskh ≈ 647 KB decoded unused.

**Estimate only (not measured, do not quote as result):** F3 chain-hop saving (one fewer render-blocking round trip; magnitude depends on network); F4 weight-trim saving (depends which woff2 a browser actually fetches per page); F7 self-hosted subset sizes (unknown until built). Google Fonts woff2 transfer per page was not measured in Phase 1 or here.

**Not verified:** which faces real browsers download/decode per page; authenticated student/teacher font loading; console errors; Lighthouse/LCP/CLS/INP; deployed commit SHA vs repo base; visual rendering on Mohamed's phone/desktop. All require the §6 protocol with Mohamed's session/screen.

## 8. Decision needed from Mohamed

1. Approve F1 (remove fonts.css link from homepage/videos/test-nivel) with §6 screenshot gate?
2. Creditos: keep Fraunces identity there, or unify to Newsreader (F2)?
3. Approve F3+F4 (single Google request, trimmed weights) and the latin-ext keep/drop call?
4. Approve F6 visible student-panel/expresiones font unification?
5. F5 deletions and F7 self-hosting: now, later, or never?

No step will be implemented without his explicit approval, one step at a time, with before/after evidence.
