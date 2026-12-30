# Lesson Media Access-Safe Plan
Date: 2026-12-28. Status: plan + non-gated slice implemented locally, uncommitted, not deployed. Visual NOT VERIFIED.

## Measured state
8 B1.1 lessons 1.85-4.49MB HTML; 580 lesson images, mostly inline data WebP; audio already preload-attributed. Inline media inflates HTML parse/memory and prevents independent caching, but moving files to public static paths could bypass lesson access gate.

## Access-safe rule
Do not externalize lesson media to unauthenticated public URLs. Externalization requires Worker route checking same session/role/group entitlement as lesson HTML, private cache headers, range support for audio/video, and fallback. That is security/auth work requiring separate owner approval and authenticated QA; not done here.

## Non-gated slice done
Added decoding="async" to lesson images lacking it. Preserved existing loading="lazy", alt, credits, order, content. No media deleted or moved.

## Vertical slices next
1. Media manifest per lesson: id, type, bytes, alt/credit, section, entitlement level.
2. Worker-gated media route prototype on test branch with test accounts only.
3. Convert one lesson (smallest S7) images to gated files, compare HTML bytes, cache, 390/1440, RTL/LTR, console/network.
4. Audio range/preload verification; video facade only with verified clips.
5. Roll out lesson by lesson with rollback to inline version.
