---
id: TASK-WEB-007
title: "Wire InspeksiDetail, TemuanDetail, and ProyekDetail to live useDemo store"
milestone: M003
prd_ref: "PRD §18 / FR-ID-01 / FR-FA-01 / FR-PR-02"
app: web
status: done
priority: high
complexity: M
github_issue: null
---

# TASK-WEB-007: Wire Detail Pages to Live Reactive Store

## Objective
Update `InspeksiDetail.tsx`, `TemuanDetail.tsx`, and `ProyekDetail.tsx` so they read `inspections`, `findings`, `controlPoints`, `dailyReports`, and `activities` from `useDemo()` instead of static helper functions (`inspectionById`, `findingById`, `controlPointById`, `inspectionsOfProject`, `findingsOfProject`, `ACTIVITY`).

## Acceptance Criteria
1. Opening an inspection created or updated in the Field App inside `InspeksiDetail.tsx` renders the live record, status, and linked findings/control point.
2. Opening a finding updated in the Field App inside `TemuanDetail.tsx` renders the live status.
3. `ProyekDetail.tsx` (Summary, Inspections, Findings, Control Points, Activities tabs) reflects live `useDemo()` records.
4. `npm run build` passes with 0 TypeScript errors and all Playwright screenshot scripts exit 0.

## Technical Notes
- Replace `inspectionById(id)`, `findingById(id)`, `controlPointById(id)`, `inspectionsOfProject(id)`, `findingsOfProject(id)`, and `ACTIVITY` lookups in those three pages with lookups against `useDemo()` arrays.
- Keep `noUnusedLocals` clean by removing unused static helper imports.

## Out of Scope
- Changing the visual layout of detail pages.

## Dependencies
- `TASK-WEB-005`
