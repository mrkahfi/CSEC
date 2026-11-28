---
id: TASK-WEB-002
title: "Add role-aware row cues and cross-module Field-to-Dashboard sync"
milestone: M001
prd_ref: "FR-NO-01 / FR-IN-05"
app: web
status: done
priority: medium
complexity: M
github_issue: null
dependencies: []
assigned_to: null
---

# TASK-WEB-002: Add role-aware row cues and cross-module Field-to-Dashboard sync

> **Milestone:** [M001 — UX & Demo Polish](../milestones/M001-ux-demo-polish.md)  
> **PRD Reference:** `FR-NO-01`, `FR-IN-05`  
> **Design Doc:** [01-ux-product-audit.md](../design/01-ux-product-audit.md)

---

## Objective

Highlight inspections awaiting the active persona's action in `InspeksiRegister` and synchronize key Field App events (daily report submission, finding verification/response, inspection decision) to the Web Dashboard via `localStorage` + `BroadcastChannel` / custom window event.

---

## Acceptance Criteria

- [ ] AC1: `InspeksiRegister.tsx` highlights rows that require action from the currently active demo `role` with a subtle left accent and `"Perlu aksi Anda"` cue.
- [ ] AC2: Submitting a daily report or updating inspection/finding status in `FieldContext` dispatches a cross-module event stored in `localStorage` that `DemoContext` / `Ringkasan` / `Aktivitas` reflects.
- [ ] AC3: `cd app && npm run build` passes with zero TypeScript errors.

---

## Technical Notes

- Related files: `app/src/pages/InspeksiRegister.tsx`, `app/src/demo/DemoContext.tsx`, `app/src/field/FieldContext.tsx`.
- Keep changes clean and local; respect `noUnusedLocals` and `noUnusedParameters`.
