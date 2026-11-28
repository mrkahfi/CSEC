---
id: TASK-WEB-008
title: "Fix SplitPresentation Story Stepper routes to valid record IDs"
milestone: M003
prd_ref: "PRD §18"
app: web
status: done
priority: high
complexity: S
github_issue: null
---

# TASK-WEB-008: Fix SplitPresentation Story Stepper Routes

## Objective
Update `STORY_STEPS` in `app/src/portal/SplitPresentation.tsx` so every step navigates to valid, existing Field App and Web Dashboard routes and record IDs.

## Acceptance Criteria
1. Step 2 (`2. Pemeriksaan QC`) opens valid Field (`#/field/temuan/fnd-004`) and Web (`#/dashboard/temuan/f-rko-012`) finding detail routes.
2. Step 3 (`3. Verifikasi & Perbaikan`) opens valid Field (`#/field/temuan/fnd-004/verifikasi`) and Web (`#/dashboard/inspeksi/insp-nw-0142`) routes.
3. `npm run build` passes with 0 TypeScript errors.

## Technical Notes
- Web finding IDs use `f-nw-021`, `f-rko-012`, etc.; Field finding IDs use `fnd-008`, `fnd-004`, etc.
- Web inspection IDs use `insp-nw-0142`, etc.

## Out of Scope
- Redesigning the SplitPresentation layout.

## Dependencies
- `TASK-WEB-006`
