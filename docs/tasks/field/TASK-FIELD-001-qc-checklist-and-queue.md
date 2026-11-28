---
id: TASK-FIELD-001
title: "Fix QC checklist mismatch and seed QC queue across projects"
milestone: M001
prd_ref: "FO-06 / FO-24"
app: field
status: done
priority: high
complexity: S
github_issue: null
dependencies: []
assigned_to: null
---

# TASK-FIELD-001: Fix QC checklist mismatch and seed QC queue across projects

> **Milestone:** [M001 — UX & Demo Polish](../milestones/M001-ux-demo-polish.md)  
> **PRD Reference:** `FO-06`, `FO-24`  
> **Design Doc:** [01-ux-product-audit.md](../design/01-ux-product-audit.md)

---

## Objective

Ensure `INSP-NW-2026-0151` (*Rangka Kuda-kuda Baja Ringan*) uses a domain-accurate roof truss checklist (`cl-atp-01`) and that `QcHome` displays actionable items across all active projects (`naw`, `rko`, `gml`) instead of empty states.

---

## Acceptance Criteria

- [ ] AC1: `cl-atp-01` in `app/src/field/data.ts` maps to roof truss inspection sections/items (spacing, fasteners/dynabolt, bracing) instead of concrete column/formwork items.
- [ ] AC2: Switching to QC Inspector (`Rina Maharani`) on `rko` or `gml` shows at least one scheduled/pending inspection or verification item on `QcHome` (and/or surfaces `clarification_required` items).
- [ ] AC3: `cd app && npm run build` passes with zero TypeScript errors.

---

## Technical Notes

- Related files: `app/src/field/data.ts`, `app/src/field/screens/Home.tsx`, `app/src/field/screens/Inspections.tsx`
- Check how `InspectChecklist` in `app/src/field/screens/Inspections.tsx` selects checklist items by `checklistId` or `pointType`.

---

## Out of Scope

- Changing Web Dashboard `INSPECTIONS` data structure.
