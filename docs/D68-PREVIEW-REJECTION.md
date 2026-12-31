# D68 Preview rejection — 2026-12-31

Status: IMPLEMENTED+TESTED locally; Preview commit/deploy pending in this batch.
NOT merged to main, NOT production, NOT OWNER VERIFIED, NOT ACCEPTED.
Credit: heavy stage, estimate above 5 weekly points; current usage unavailable, estimate inexact.

Owner screenshots 1000265824–1000265826: D67 NOT ACCEPTED.
Fixes: footer RUTA/PATH course CTA gold/dark 52px/14px (was navy-on-navy blank-looking),
localized route/footer/H1, menu Sesiones + Expresiones, mobile gated 8-session selector
with no session wall and no Pexels credit in compact preview, sample step 05 unclipped
(single-column mobile sample), teacher name Mohamed (brand remains Spanish with Mo),
badges 01–07 #D49B1A background, #0B192C text, weight 800, tabular numbers.
Nano Banana generated before/after rejected (no generated images); real Playwright
390px screenshots used instead.

## Binary PDF declaration (Preview, synthetic isolated)
The 8 Preview `libro.pdf` files are binary A4 PDFs (595.92×842.88 pt), %PDF-1.4:
S01 1,551,197 B/54 pp, S02 1,746,443/54, S03 2,121,095/62, S04 1,721,425/53,
S05 855,380/52, S06 649,507/44, S07 920,351/42, S08 1,046,947/51.
They live only in the isolated synthetic Preview tree (`public/sesiones/.../libro/libro.pdf`),
are NOT uploaded in this text commit (GitHub snapshot is UTF-8 only), and must never
enter production as synthetic stubs. Real production PDFs need their own approved release.

Pending: Mohamed PIN entry + Android measure; palette/name final decision;
listening approved source; workflows permission (PR2); authenticated interiors.
