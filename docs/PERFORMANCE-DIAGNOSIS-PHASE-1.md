# Performance Diagnosis — Phase 1 (read-only)

**Date:** 2026-12-28 09:38–09:45 Africa/Cairo (07:38–07:45 UTC)
**Branch:** `phase1-performance-diagnosis` (documentation only, based on `main` @ `86a92fb4e7e7a03b8a9139723351752be9292cdb`)
**Deployed site:** https://spanish-with-mo-site.mohamedkhale647.workers.dev/
**Scope honored:** no code, CSS, JS, fonts, Worker, DB, Cloudflare, Firebase, DNS, secrets, production, dependencies, auth data, deploy, or merge to `main` was changed. This file is the only change.

**Contracts read first:** `docs/SWM-PRODUCT-AND-ENGINEERING-SPEC.md` (draft, on `docs/product-engineering-spec`), `AGENTS.md` (rules 50–54), `.github/skills/spanish-with-mo-ux/SKILL.md`, `docs/panel-contract.md`, `docs/PERFORMANCE_BUDGET.md`.

## 1. Executive answer

The single largest measured bottleneck is **`assets/fonts.css`: 1,433,923 bytes on disk, ~1,070,000 bytes transferred (brotli) on every cold homepage load**, loaded as a normal render-blocking stylesheet in `<head>` (`index.html:7`, no `media`, no preload/async pattern). It is ~4.8× the transferred size of the homepage HTML itself (~220–237 KB brotli) and ~78× the next stylesheet (`swm-theme.css`, ~13 KB transferred).

Second bottleneck: **homepage HTML is 338,088 bytes decoded**, of which ~303,724 base64 characters are 10 inline `data:` images (~228 KB decoded). HTML is served `no-store`, so this cost repeats on every visit.

Third: **cache policy forces revalidation of every CSS/JS asset on every load** (`no-cache, must-revalidate`, even for versioned `?v=20261228-contract1` URLs), and HTML is `no-store`. Correct for correctness after the "todo sale igual" incident, expensive for repeat visits.

## 2. The 1.43 MB font file — full evidence

### 2.1 What it is

| Property | Value (measured in repo snapshot) |
|---|---|
| Path | `assets/fonts.css` |
| Live URL | https://spanish-with-mo-site.mohamedkhale647.workers.dev/assets/fonts.css |
| Size on disk | 1,433,923 B |
| gzip (local, level 9) | 1,081,109 B |
| Live transfer (brotli, curl `--compressed`) | 1,069,217 / 1,071,156 / 1,070,533 / 1,070,060 B (4 samples) |
| Live headers | `200`, `content-type: text/css`, `cache-control: no-cache, must-revalidate`, `x-swm-build: v3-20261228`, `cf-cache-status: HIT` |
| Live timing (this VM, unthrottled) | TTFB 0.29–0.73 s, total 0.78–1.50 s |
| `@font-face` rules | 30, all `font-display: swap`, all with `unicode-range` |
| Font payload format | Every face is a base64 `data:font/woff2` URI inside the CSS. Zero external font URLs. |
| Decoded woff2 total | ~1,061,000 B across 30 faces (base64 inflates ~33% before compression) |

### 2.2 Families, weights, subsets inside

| Family | Faces | Weights/styles | Decoded woff2 |
|---|---|---|---|
| IBM Plex Sans Arabic | 12 | 300/400/500/600 × 3 subsets | ~287 KB |
| Inter (variable) | 2 | 300–600 × 2 subsets | ~133 KB |
| Literata (variable) | 4 | 400–700 normal + 400–600 italic × 2 | ~317 KB |
| Spectral | 10 | 300/400/500/600 + italic 400 × 2 | ~216 KB |
| Noto Naskh Arabic (variable) | 2 | 400–700 × 2 subsets | ~114 KB |

A sibling file `assets/fraunces.css` (446,479 B disk, ~338 KB gzip, 6 Fraunces faces, same base64 pattern) exists but is referenced by only one page (`es/creditos/index.html`).

### 2.3 Which pages load it, and do they need it?

Only **4 HTML files** reference `fonts.css`: `index.html` (homepage), `es/videos/index.html`, `es/creditos/index.html`, `es/test-nivel.html`. Login, student panel, and teacher panel do **not** load it.

Need analysis (homepage): the inline CSS names `Inter` (body) and `Fraunces` (headings), but `assets/swm-type.css` — loaded right after — overrides everything with `!important` to **Archivo / Newsreader / IBM Plex Sans Arabic from Google Fonts** (`@import` to `fonts.googleapis.com`). So on the homepage:

- Literata, Spectral, and Noto Naskh Arabic (~647 KB decoded, ~60% of the file) have **no matching `font-family` use** found in homepage/theme CSS.
- Inter is named only in rules that `swm-type.css` overrides with `!important`.
- Fraunces is named in homepage headings but its `@font-face` lives in `fraunces.css`, which the homepage does **not** load — headings fall back to Newsreader/Georgia via the override.
- IBM Plex Sans Arabic is genuinely used for Arabic, but `swm-type.css` already loads it from Google Fonts too (weights 400/600/700) — **duplicate delivery of the same family**.

Conclusion: the homepage pays ~1.07 MB transferred for a font bundle whose families are mostly unused or duplicated by the Google Fonts import in the next stylesheet. This is a confirmed root cause, not a suspicion. (Which exact faces a given browser *decodes* depends on `unicode-range`/usage — with `data:` URIs the whole CSS must still download and parse before first paint regardless.)

### 2.4 Render-blocking

`<link rel="stylesheet" href="/assets/fonts.css">` is the first stylesheet in `<head>`, before the inline `<style>` and the other three stylesheets. Stylesheets block first paint. At Lighthouse mobile throttling (1.6 Mbps), 1,069,217 B alone needs **~5.35 s of download**; homepage HTML (~220 KB) needs ~1.1 s. Even though `font-display: swap` prevents invisible text *after* the CSS arrives, nothing paints until this CSS file itself downloads and parses. This is the dominant LCP/FCP risk on mobile.

## 3. Lighthouse — attempted, not obtained (honest status)

| Route | Mobile | Desktop | Status |
|---|---|---|---|
| Homepage `/` | — | — | NOT MEASURED |
| Login `/login/` | — | — | NOT MEASURED |
| Student `/panel/` | — | — | NOT MEASURED (also auth-gated: unauthenticated = 401 gate) |
| Teacher `/app/profesor/` | — | — | NOT MEASURED (also auth-gated: unauthenticated = 401 gate) |

Why: (1) PageSpeed Insights API returned **HTTP 429 quota exceeded** for the shared consumer project on 2026-12-28 07:38 UTC; (2) local Chromium (`/opt/meta-chromium/chrome` 158) refuses to start in this agent environment ("Hatch WebGL domain policy is required for browser startup"); (3) installing Lighthouse would add a dependency, which Phase 1 forbids. **No Lighthouse score, LCP, CLS, or INP number is claimed anywhere in this document.** Section 4 is a clearly-labeled proxy instead.

Auth note: student/teacher routes return `401` with a ~6 KB gate page to unauthenticated requests (verified live). Real authenticated Lighthouse for those routes needs Mohamed's logged-in browser session or a test account run by Mohamed — it cannot be done from here without credentials, and none were requested or used.

## 4. Proxy measurements (curl, live deployed site, 2026-12-28 ~07:38 UTC)

Environment: this VM, unthrottled connection via proxy, `curl --compressed`, new connection per request. These are transfer/timing proxies, **not** Web Vitals.

| URL | Status | Transfer (br/zstd) | TTFB | Total | Notes |
|---|---|---|---|---|---|
| `/` (homepage HTML) | 200 | 220,302–237,275 B | 0.58–1.01 s | 0.85–1.26 s | Decoded 338,088 B = repo `index.html` exactly; `cache-control: no-store`; `x-swm-build: v3-20261228` |
| `/assets/fonts.css` | 200 | ~1,070,000 B | 0.29–0.73 s | 0.78–1.50 s | Render-blocking, see §2 |
| `/assets/swm-theme.css?v=20261228-contract1` | 200 | 12,944–13,780 B | 0.59 s | 0.64 s | `no-cache, must-revalidate` despite versioned URL |
| `/assets/swm-type.css` | 200 | 1,284 B | 0.31 s | 0.31 s | Contains Google Fonts `@import` (extra cross-origin CSS, 522 B, then woff2 files from `fonts.gstatic.com`) |
| `/assets/swm-contract.css` | 200 | 2,263 B | 0.50 s | 0.51 s | |
| `/assets/swm-theme.js` | 200 | 11,408 B | 0.65 s | 0.70 s | Loaded in head **without** `defer`/`async` on homepage and login (parser-blocking) |
| `/assets/swm-nav.js`, `visitas.js`, `swm-contract.js` | 200 | 693 / 1,310 / 415 B | — | — | `defer` ✔ |
| `/favicon.svg` | 200 | 19,502 B | 0.69 s | 0.80 s | 25,876 B on disk — large for a favicon |
| `/login/` HTML | 200 | 2,718 B | 0.35 s | 0.36 s | Decoded 7,356 B; no fonts.css ✔ |
| `/panel/` (unauth) | 401 | 6,022 B | 0.27 s | 0.27 s | Gate page, `private, no-store` |
| `/app/profesor/` (unauth) | 401 | 6,041 B | 0.58 s | 0.59 s | Gate page, `private, no-store` |
| `/api/health` | 200 | 39 B | 0.56 s | 0.56 s | Body `{"ok":true,"service":"Spanish with Mo"}` |
| `/api/me`, `/api/teacher-summary` (unauth) | 401 | 56 B | — | 0.24–0.31 s | Correctly gated |

Homepage cold-load request inventory (from deployed HTML): 4 stylesheets (fonts/type/theme/contract) + Google Fonts CSS via `@import` + its woff2 files + 4 scripts (1 parser-blocking) + favicon + manifest. Inline: ~9.4 KB `<style>`, ~5.5 KB inline script, 10 `data:` images (~228 KB decoded inside the HTML). Estimated cold transfer before images-from-Google-Fonts: **~1.35 MB**, of which fonts.css is ~79%.

Console errors / network failures in a real browser: **not observed — no browser was available** (see §3). Not claimed clean.

## 5. Other repo-side weight (context, not all on critical path)

| File | Disk | Note |
|---|---|---|
| `app/assets/app.20261208T0332-dash.js` | ~1.6 MB | Old bundle; previously reported unlinked. Not verified live-referenced in this phase |
| `assets/swm-i18n.js` | 192,866 B (53,401 B transfer) | Dictionary; per budget doc loads only for non-Spanish — load condition not re-verified here |
| `src/worker.js` | 254,789 B (~67 KB gzip) | Worker code size; affects cold start, not page transfer |
| `assets/swm-theme.css` | 57,349 B | Layered overrides; 12.9 KB transfer |
| `index.html` | 338,088 B | See §1 |

## 6. Cloudflare — repo-confirmed vs deployed-confirmed vs needs Mohamed

**Confirmed in repo (`wrangler.jsonc` @ main 86a92fb):** Worker `spanish-with-mo-site`, `main: src/worker.js`, Static Assets binding `ASSETS` with `run_worker_first: ["/*"]`, D1 binding `DB` → `spanish-dp`, Durable Objects `CHAT_ROOMS`, AI binding, KV `PUBLIC_CACHE`, Analytics Engine `ANALYTICS`, AI Search namespace `spanish-with-mo`, Images url-transformations (allowed origin `i.ytimg.com`), cron `17 3 * * *`. Vectorize is **commented out** (index not created).

**Confirmed deployed (live HTTP evidence only):** site serves from Cloudflare (`server: cloudflare`); Worker runs first (gate 401s, `x-swm-build: v3-20261228`, cache headers as in §4); homepage decoded size exactly matches repo `index.html` at main; `/api/health` answers. **Bindings are NOT verified from config** — a binding existing in `wrangler.jsonc` does not prove it is bound in the deployed Worker.

**Needs Mohamed in the Cloudflare dashboard (cannot verify from here):** deployed version/commit SHA actually serving (Workers → spanish-with-mo-site → Deployments); that D1/KV/AI/AI-Search/Analytics/DO bindings show on the deployed version; Workers Logs for runtime errors; whether the GitHub→Cloudflare deploy pipeline is connected to `main` and its last successful deploy time. Note the mismatch risk: repo main head is `86a92fb` while the live build header still says `v3-20261228` (the f47c24d-era label) — asset URLs carry `?v=20261228-contract1`, so content may be current with a stale label, or deployment may lag. Only the dashboard (or a fingerprint change) can settle which.

## 7. Root causes (confirmed)

1. **Base64 font bundle as render-blocking CSS** — `assets/fonts.css` ships 30 woff2 faces inline; the whole 1.07 MB transfer blocks first paint on the 4 pages that load it, while most families are unused or duplicated by Google Fonts (§2.3).
2. **Inline base64 images inflate uncacheable HTML** — ~228 KB of the 338 KB homepage is `data:` images; HTML is `no-store`, so repeat visits repay it fully and images can never cache separately.
3. **Revalidation-everything cache policy** — versioned assets still `no-cache, must-revalidate`; every repeat load pays a round trip per asset (TTFBs above show ~0.3–0.7 s each from this VM).
4. **Duplicate font systems** — self-hosted bundle + Google Fonts `@import` (render-blocking chain: HTML → swm-type.css → fonts.googleapis.com CSS → gstatic woff2) for overlapping families.
5. **Parser-blocking theme script** — `swm-theme.js` in head without defer on homepage/login (11.4 KB transfer; small but on critical path).

## 8. Recommendations (ordered by impact ÷ risk — none applied in Phase 1)

| # | Fix | Files | Expected improvement | Risk |
|---|---|---|---|---|
| 1 | Remove `fonts.css` link from homepage (and audit the other 3 pages); keep one font system (Google Fonts via swm-type.css, or self-host only used faces as separate woff2 files with long cache) | `index.html`, `es/videos/index.html`, `es/creditos/index.html`, `es/test-nivel.html` | −~1.07 MB transfer and −~5.3 s mobile-throttled blocking download on homepage; largest LCP/FCP win available | Low–medium: verify Arabic rendering + heading font visually (390px/desktop, day/night) before/after; Mohamed visual confirmation is the gate |
| 2 | Long-cache versioned assets (`immutable`, 1 year) since URLs already carry `?v=`; keep HTML `no-store` | `src/worker.js` cache headers | Repeat visits: zero asset round trips; faster panel/login repeat loads | Low: version bump discipline required on every asset change |
| 3 | Move homepage `data:` images to real files (WebP, sized) with cache headers + `loading="lazy"` below fold | `index.html`, new image assets | HTML 338 KB → ~110 KB decoded; images cache independently | Medium: visual check each image; keep credits |
| 4 | Replace Google Fonts `@import` with `<link>` + `preconnect`, or self-host the 3 used families subsetted | `assets/swm-type.css`, page heads | Removes one render-blocking chain hop | Low |
| 5 | `defer` on `swm-theme.js` where order allows, or move to body end | page heads | Small critical-path win | Medium: theme flash (FOUC) risk; test night mode |
| 6 | Shrink `favicon.svg` (25.9 KB → <2 KB simplified) | `favicon.svg` | −~18 KB transfer on first load | Low: logo must stay Mohamed's original — simplify paths only with his OK |
| 7 | Decide fate of unlinked 1.6 MB old bundle + `fraunces.css` (446 KB, 1 page) | `app/assets/…`, `assets/fraunces.css` | Repo/deploy size; no user impact if truly unlinked | Needs Mohamed decision (deletion) |

## 9. Not verified / open

- Lighthouse scores, LCP, CLS, INP (mobile + desktop, all 4 routes): **not measured** — PSI 429, no local Chrome, no new dependencies allowed. Next step: Mohamed runs PageSpeed Insights from his browser, or approves a Lighthouse run in an environment with Chrome.
- Authenticated student/teacher performance: not measured (401 gate unauthenticated; no credentials used).
- Browser console errors and failed requests: not observed (no browser).
- Deployed commit SHA and live bindings: not verified (dashboard only, §6).
- Whether `swm-i18n.js` truly loads only for non-Spanish: not re-verified.
- Screenshot: none captured (no browser available in this environment).
- TTFB numbers are from this VM through a proxy; treat as relative, not user-realistic absolutes.
