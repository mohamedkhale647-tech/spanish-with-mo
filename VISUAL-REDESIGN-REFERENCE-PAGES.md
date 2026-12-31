# Visual Redesign Pass 2 — Reference Pages (2026-12-30, local only)

Branch `feature/mobile-redesign-local`, HEAD `0eb5cda`, uncommitted.
Before: `~/workspace/your_files/swm-batch0-baseline-20261230/`
Pass 1 (rejected): `~/workspace/your_files/swm-mobile-after-20261230/`
Pass 2 after: `~/workspace/your_files/swm-visual-pass2-after-20261230/`
(101 PNG + `manifest.json`; 5 reference pages × 360/390/430/768/1024/1440
light ES + dark 390/1440 + AR-RTL 390, plus 27 platform routes × 390/1440.)

Design language: editorial, calm, educational. Cream page `#FAF8F3`,
white flat surfaces, hairline dividers instead of boxes, navy `#0F2744`
primary, gold `#C99A2E` as ONE accent (rule / number / current mark),
dark gold `#8A6A1F` for text on light, Newsreader headings / Archivo body,
Tajawal / IBM Plex Sans Arabic, day white, night truly black, original
logo file only, far less text, whitespace first.

## 1. Homepage `/`
Defects (Pass 1): header crowded, logo clipped, brand name hidden
(`font-size:0`), four competing controls, duplicate Empezar (header +
hero), H1 four huge lines, tag pill, navy slab hero-card, desktop hero
narrow against an empty navy slab, crowded journey pills, footer route
labels invisible on navy, white social squares, FAQ boxed with gold edge.
Redesign: readable brand + quiet icon utilities (Entrar ghost text,
language/theme icon buttons, header Empezar hidden on mobile as a
duplicate of the hero primary); hero = eyebrow with gold rule, serif H1
clamp 42–68px, one line, gold-rule meta, two buttons; hero-card becomes a
numbered editorial index (01–04, hairlines); journey becomes a numbered
index row; sections 44–72px rhythm, flat cards; teacher strip editorial
split with divided rows; course cards flat with photo + visible credit;
levels progression rows; FAQ plain hairline rows; organized navy footer
(gold top rule, route steps legible, columns, © 2026 Spanish with Mo).
Conflict named, content untouched: eyebrow «Escuela de español por Zoom»
and teacher strip «Aprende con Mo, en directo» vs the hero rule (no
«clases en vivo» / no Mohamed-as-teacher in hero) — REQUIRES OWNER REVIEW.

## 2. Login `/login/`
Defects: navy band behind card, gold top border, heavy shadow, local
error text dominating, two forms stacked in one card, gold retry and gold
request competing with the primary.
Redesign: plain cream background, flat 452px card, serif H1, one navy
primary (Continuar), outline Google / request / retry, request section
separated by hairline, theme icon in card corner, dark = true black with
white primary. Login rules unchanged (students email/phone link/code, no
password/account creation; staff email+password; Google chooser).

## 3. Levels `/niveles/`
Defects: breadcrumb + pill tabs duplicating navigation, generic cards,
gold B1 numeral low contrast, gold bottom-nav slab covering content.
Redesign: quiet top bar, underline tabs (1·Niveles 2·Unidades 3·Sesiones),
serif H1, editorial level cards, navy serif code including B1, plain
uppercase tag, text-arrow link, quiet note, white/black mobile bottom nav
with gold current mark. Only B1.1 active; B2 unadvertised.

## 4. Sessions `/sesiones/`
Defects: different shell from Levels (inconsistency), huge cards, gold
A1/A2/B1 numerals, navy/gold tag pills, error banner with full-width gold
Reintentar dominating.
Redesign: same shell language as Levels, flat white hairline cards, active
card white with gold top rule, serif navy session number, plain uppercase
tag, quiet access notice with outline auto-width retry, white flat CTA
with navy primary. Copy «9 subniveles · A1.1 a B1.3» (marketing hasta B1)
left as-is; 12 sublevels A1.1–B2.3 remain the product truth.

## 5. B1.1 Sesión 6 `/es/clase/b11-s06-quiero-que/`
Defects: stacked navy header, competing pills, step carousel clipped,
multiple navy bars (PASO pill, Meta navy slab, Qué hacemos navy bar),
floating bottom dock overlapping content, order-card badge clipped
(«EMPIEZA AQ…»), desktop step strip showing only step 01 in a huge box.
Redesign: white/cream header (logo + name + session meta), outline
Presentar/Panel/«بالعربي», navy Libro·Repaso primary, calm 7-step bar
(current = navy + gold mark; desktop 7 equal columns, mobile horizontal
snap scroll), eyebrow + serif section title, Meta goal as accent-soft
callout with gold rule, «Qué hacemos» plain heading + flat numbered order
cards (3-col desktop / 1-col mobile, EMPIEZA AQUÍ unclipped), flat
carta/reading/opcion/«Ver respuesta esperada», compact repaso dock with
body bottom padding, dark lesson theme. Seven sections, Vídeo fragment
replay, teacher guidance off student screen: preserved. `SWM_KEY`/`off()`
untouched.

## Status
IMPLEMENTED + TESTED + VISUALLY VERIFIED locally (screenshots inspected).
NOT OWNER VERIFIED / NOT ACCEPTED — only Mohamed marks those.
REQUIRES OWNER REVIEW: hero eyebrow/teacher-strip conflict, final look on
his phone.
