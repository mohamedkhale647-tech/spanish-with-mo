# Pass 3 — Pedagogical Research Implementation Matrix (2026-12-30)

Source: Master Spec (only original found; 8 named docs MISSING — see gap
analysis). Evidence labels per spec §2: most L2 evidence PARTIAL; no claim
that TBLT/a fixed 12-stage sequence is proven optimal (spec §2.2).
Statuses are code/render evidence, not owner acceptance.

## Principles P1–P10
| ID | Status | Evidence / Pass 3 change | Verify next |
|---|---|---|---|
| P1 Speech is outcome | PARTIAL | Speaking prompts/reto/Empieza así exist; overview journey now states the spoken outcome per step; no in-lesson recording in S06 | Observed learner task |
| P2 Task ≠ practice | PARTIAL | Conversación purpose line (preguntar·escuchar y resumir·responder) now visible on overview; info-gap/outcome still implicit in source | Task-contract review, owner |
| P3 Grammar explain→use | IMPLEMENTED (structure) | Usos cards, Ahora tú, transfer speaking; reading composition calmer | Learner completes + explains |
| P4 Listening attempt | PARTIAL | Purpose-before-play line on overview; replay preserved; real audio owner-pending, TTS fallback labelled in product | Mobile playback, real audio |
| P5 Vocabulary retrieval | PARTIAL | Word bank 24 documented; repaso route; delayed retrieval not wired as evidence | Recall test, book source |
| P6 Evidence progress | PARTIAL | Activity events exist; NOT relabelled in Pass 3 (owner policy) | Owner rubric decision |
| P7 Arabic mediation | IMPLEMENTED (structure) | بالعربي pill scoped RTL verified by click; no global flip | RTL regression on phone |
| P8 Mobile-first | IMPLEMENTED local | 360–1440 overflow 0, touch ≥44, body ≥16 | Real Android, owner phone |
| P9 One source of truth | PARTIAL | Catalog/nav/API owners exist; dual overview renderers now share composition, merge NOT DONE | Route/DOM audit |
| P10 Trustworthy states | IMPLEMENTED local (shells) | Boot+error/retry in 20 student shells; access error ≠ visitante/pendiente; teacher gate honest | Forced-failure signed-in |

## Learner journey 1–11
Access PARTIAL (gate exists, signed-in NOT TESTED) · Orientation
IMPLEMENTED local (journey overview) · Resume PARTIAL (hash routes work;
no resume affordance/key) · Listening PARTIAL · Grammar IMPLEMENTED
(structure) · Vocabulary PARTIAL · Conversation PARTIAL · Practice +
hidden keys PARTIAL (reveals closed verified; S08 keys stripped
server-side pre-existing) · Feedback in context NOT TESTED signed-in ·
Completion = requirements PARTIAL (click-based events) · Next step/return
IMPLEMENTED local (Anterior/Siguiente, Ruta de la sesión, sequence links).

## Teacher journey 1–9
Single home IMPLEMENTED (structure) · Pending/upcoming/follow-up PARTIAL ·
True zero vs failure IMPLEMENTED (structure) · Pending item context
PARTIAL · Review evidence PARTIAL · Feedback/retry PARTIAL (AI-draft vs
sent distinction must stay visible) · Persisted confirmation NOT TESTED ·
Return updated state NOT TESTED · Student record + next session PARTIAL.
All signed-in teacher verification NOT TESTED locally (no auth).

## Backlog SWM-*
CORE-001 PARTIAL · CORE-002 PARTIAL · CORE-003 IMPLEMENTED local shells ·
CORE-004 PARTIAL/BLOCKED (auth scope) · CORE-005 PARTIAL (open/resume
presentation done, phone journey pending) · CORE-006 PARTIAL ·
LESSON-001 PARTIAL (audio BLOCKED BY SOURCE) · LESSON-002 IMPLEMENTED
(structure) · LESSON-003 PARTIAL · LESSON-004 PARTIAL (inventory BLOCKED)
· LESSON-005 PARTIAL · UX-001 IMPLEMENTED local (axe/touch/overflow;
320px + keyboard walkthrough NOT RUN) · ASSESS-001 MISSING/BLOCKED owner ·
ASSESS-002 PARTIAL · RESEARCH-001 BLOCKED (books/docs missing) ·
RESEARCH-002 MISSING (needs users) · EXPAND-001 PARTIAL presentation ·
PLATFORM-001 NOT DUE (spec: only after measured gap).

## Sequence lenses vs S06 (parent-supplied; not named as proven in spec)
CONTEXT strong (reto/escena first) · COMPREHENSION PARTIAL · NOTICING
PARTIAL (errores/frases, no explicit discovery prompt) · FIRST ATTEMPT
present (Habla primero) · GUIDED DISCOVERY PARTIAL · SUPPORT present
(بالعربي, Empieza así) · AUTHENTIC INPUT PARTIAL (real interviews, clip
minutes/phrases pending) · GUIDED PRACTICE present · COMMUNICATIVE TASK
PARTIAL (contract implicit) · FEEDBACK PARTIAL (after-turn correction
method; in-lesson evidence thin) · TRANSFER present (reto) · RETRIEVAL
PARTIAL (repaso + reto recovery; spacing system prototype only).
CEFR: B1.1 is academy sublevel, descriptor mapping BLOCKED (official
Companion Volume page check + books). Four Strands: input/output/
language-focused present, fluency strand weakest. Focus on Form:
IMPLEMENTED (structure). Arabic mediation: IMPLEMENTED (structure).
No decorative interactions added; no lesson content invented or replaced.
