# Spanish with Mo — UI/UX Design Handoff

## Scope

This is a **design and prototyping proposal only**. It is not connected to production, GitHub, the existing backend, Zoom, payments, or student data. No production files were changed and no deployment was performed.

## Prototype contents

The static prototype contains visual previews for:

1. Public homepage.
2. Programs and course levels.
3. Student dashboard.
4. Student lesson workspace — mobile-first.
5. Student homework and submissions.
6. Student progress surface.
7. Teacher dashboard.
8. Teacher live lesson workspace.
9. Login and registration.
10. Design system and reusable components.
11. Navigation and UX decision handoff.

## Product model

Zoom remains the live teaching platform. Spanish with Mo is the participation and digital coursebook layer: students follow the teacher-led activity, answer, submit work, receive feedback, and see their next focus. The design is intentionally not a self-study content marketplace.

## Visual direction

- Deep Midnight Navy: `#101B33`
- Warm Orange: `#F28C28`
- Warm Ivory: `#F7F4ED`
- Feedback Green: `#21866E`
- Editorial, professional, calm, and highly readable.
- Orange is reserved for action and progress.
- Navy is used for trust, navigation, and teacher workspace authority.

## Access-boundary decisions

Student UI does not show teacher notes, answer keys, other learners’ private data, or owner controls. Teacher UI exposes a private answer-key panel and private teaching guidance only in teacher mode. The same lesson content is represented in both modes, but role-sensitive fields are visually separated.

## Content assumptions

The screens use realistic Spanish examples such as `¿Me lo puedes repetir, por favor?` and `por / para` in workplace contexts. They do not invent testimonials, student counts, partnerships, qualifications, employment guarantees, prices, or outcomes. The `≤ 6` group-size marker is a direct product constraint from the assignment, not a claim about current enrollment.

## Approval questions

1. Confirm English as the default interface language and the final language-selector behavior.
2. Confirm the approved course/session architecture before implementation.
3. Confirm the final registration and authentication flow.
4. Confirm which progress metrics are backed by actual reviewed work.
5. Confirm the role/permission model with the implementation agent before backend work.

## Rendering checks

- Static HTML prototype rendered with Chromium.
- Desktop full proposal render generated.
- Mobile full proposal render generated.
- Individual desktop and mobile screen previews generated.
- Proposal PDF generated and visually inspected.
