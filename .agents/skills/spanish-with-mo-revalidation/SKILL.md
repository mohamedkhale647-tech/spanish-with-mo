---
name: spanish-with-mo-revalidation
description: Project workflow for Spanish with Mo. Use before any code, content, design, or deployment task in this repository to preserve existing behavior, inspect prior rules, run deterministic revalidation, and report errors before declaring work complete.
---

# Spanish with Mo — Revalidation Skill

## Mandatory order

1. Read `AGENTS.md` first, then `docs/DEVELOPMENT-PROTOCOL.md` + `docs/SKILL.md`, before changing code, content, layout, navigation, media, or deployment configuration. Precedence (Fase 0): newest explicit Mohamed decision > AGENTS.md > DEVELOPMENT-PROTOCOL > docs/SKILL.md > domain docs > trackers. Status: PROVISIONAL (only Mohamed marks APPROVED). This Skill adds execution safeguards and does not replace them.
2. Inspect `git status`, the current branch, recent commits, and the files that will be affected. Do not overwrite, delete, or regenerate existing pages merely to make the task easier.
3. Create or use a dedicated non-`main` branch for changes. Keep the original behavior intact unless the task explicitly changes it.
4. Before editing, write down the requested outcome and the files expected to change. If a requirement is unknown, mark it as `PENDING` rather than inventing content, media, timestamps, translations, or measurements.
5. Make the smallest coherent change. Preserve existing IDs, routes, navigation, text fixed by Mohamed, accessibility attributes, and working functionality unless the task requires otherwise.
6. Run the repository validator after every meaningful change:

   ```bash
   python3 scripts/revalidate_project.py
   ```

7. Treat every `ERROR` as a blocker. Fix it or report it explicitly. `WARN` is not proof of success and must be reviewed.
8. Review `git diff --check`, the complete diff, and the changed-page behavior. Confirm that old files and old functionality remain unless intentionally changed.
9. Do not claim “complete”, “published”, or “fixed” from a local build alone. Verify the real files or deployed URL when deployment is authorized; otherwise state that deployment was not checked.

## Revalidation requirements

The validator must check at least:

- required project files and the Cloudflare asset directory;
- broken local `href` and `src` references, while ignoring hash links, external URLs, data URIs, and unresolved JavaScript template placeholders;
- duplicate HTML IDs and `<details open>` elements that leak hidden answers on initial load;
- obvious placeholder markers such as TODO/FIXME in changed user-facing files;
- Git whitespace errors;
- whether the working tree and changed files are clearly reported.

Do not silence an error by weakening the validator. If a dynamic route cannot be statically resolved, report it as a warning with the exact file and expression.

## Change and deployment guardrails

- Never commit secrets, tokens, passwords, student data, or private credentials.
- Production only inside the newest explicit scope from Mohamed for that exact release/commit (D59 gates + his scoped approval; a general yes is never blanket permission). Never modify Cloudflare/Firebase settings, DNS, auth, D1 schema/data or secrets without separate explicit approval naming the exact impact.
- Do not remove the existing `docs/SKILL.md`; do not merge this Skill into it unless specifically requested.
- Keep generated or embedded assets unchanged unless the task specifically concerns them.
- Before a commit, provide the complete copyable report (never short): files changed, behavior changed, validator/test output with counts, evidence paths, unresolved errors/warnings, NOT RUN items, and deployment status.
