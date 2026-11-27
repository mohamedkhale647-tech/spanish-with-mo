# AGENT DRAFT. Owner master requirements 1 (profile/owner/speaking) and 2 (live class recording/group/feedback). Status per item: IMPLEMENTED+TESTED by the website lane only. Nothing VERIFIED or ACCEPTED here.

## Existing implementation audit (before change)
Reused: users+roles (owner/admin/teacher/student, server RBAC), courses, enrollments (manual payment), lessons, live_classes (schedule + join info), assignments/submissions (+private file store, octet-stream), assessments/attempts (SCORE-ONLY), notifications, audit_log, upload allowlist, session auth, backup/restore.
Missing and added (migration 004, additive only, no drops): users.student_code (unique, backfilled SWM-nnnnn), lessons.session_code (canonical ID, staff-entered, never generated), groups, group_members, announcements, speaking_tasks, speaking_submissions, feedback, class_recordings.
Not added (no duplicate systems): no new auth, storage, or notification system.

## Traceability (feature -> test in tests/test_platform.py test_21 unless noted)
- Owner dashboard + student directory search by name and Student ID: staff directory; owner sees all (test_21, UI test).
- Teacher scoped to own groups/courses: t2 sees none, 403 on profile (test_21; mutation: removing scope fails).
- Unified student profile (identity, ID, enrollments, groups, session history, final scores only, writing feedback, speaking + released feedback): /api/me/profile and /api/staff/students/{id}; read audited.
- Submissions linked to student, canonical session ID, task, level, attempt, timestamp, group: DB check in test_21.
- Speaking recording upload (audio/video allowlist), attempts max 3, private store, authenticated playback with audio/video type + nosniff + no-store + CSP sandbox, owner/teacher/own student only, other student/teacher/anon blocked, every play audited.
- Feedback: teacher drafts, approval needs a score and a teacher/admin of that course, student sees only approved, rejected/draft never; automated_draft source exists in the schema but NOTHING generates it (see blockers).
- Group workspace (schedule+join info, recordings, announcements, assignments, speaking tasks): members only; other student/teacher 403.
- Class recordings: consent flag required, retention date required, expiry hides and blocks playback, sweep deletes the file, delete route; no public URLs (cookie auth only).
- Group aggregate report: counts from teacher-entered error tags, hidden unless 2+ students share a tag, no names; teacher-only. Individual-attention list (students with no submission) is teacher-only.
- SCORE-ONLY / no keys in student views: student profile JSON asserted free of correct_index, rationale, teacher_notes, internal tags, author ids.
Mutation checks: 7 sabotaged variants (draft visible to student, teacher unscoped, speaking media open, consent/retention ignored, k-anonymity off, group isolation off, approve without score) each fail the suite.
UI (Chrome, 390 px): student uploads, sees announcement; teacher opens profile from directory, saves draft, student cannot see it, approves, student sees released feedback; no horizontal overflow.

## Remaining blockers and dependencies
1. Zoom: NOT audited. No Zoom account/plan/API/webhook access was checked, so no Zoom sync exists. Recordings are uploaded manually by the group teacher into private storage. Needs owner/Zoom access decision.
2. AI analysis (transcription, error detection, pronunciation): NOT built, no provider audited or approved (cost, data privacy). The feedback table can hold an automated draft but nothing creates one. Group "brief" is a rule-based aggregate of teacher tags, not AI.
3. Upload size: JSON/base64 with 5 MB cap, too small for class recordings and long video. Needs multipart/chunked upload or direct private object storage (hosting decision).
4. In-browser recording uses the phone's file picker (audio/video capture), not a custom recorder.
5. Consent text, retention periods, deletion policy: owner decisions (PUB-3); the system enforces a consent flag and a retention date but the policy content is not defined.
6. Full next-session teaching brief (activities, role-plays) and next assessment comparison over time: only the aggregate report exists.
7. Canonical session IDs: stored as given by staff, no check against the 120-ID list yet (needs the reconciled list).
8. Student-facing writing submissions inside the profile show title/date/feedback; per-session answer views for staff beyond this are not built.
