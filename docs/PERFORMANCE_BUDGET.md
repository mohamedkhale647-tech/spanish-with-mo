# Performance Budget
- Panel: one summary API call; lazy tabs (24 student cards per load); no duplicate scripts/styles.
- One contract stylesheet (~6.3KB) replaces three layers (~6.7KB) and three requests with one.
- No CDN design/icon/modal libraries; inline SVG icons; dictionary loads only for non-Spanish.
- HTML no-store, css/js no-cache must-revalidate, x-swm-build header; verify live fingerprint, never claim live from commit.
- Stages: A contract/docs, B shell/navigation, C panel data, D search, E guards/roles, F performance/cache, G verification/screenshots. Each stage evidence before the next.
