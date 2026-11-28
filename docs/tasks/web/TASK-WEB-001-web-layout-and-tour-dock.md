---
id: TASK-WEB-001
title: "Fix Ringkasan truncations, InspeksiRegister ID wrapping, and DemoTour dock"
milestone: M001
prd_ref: "FR-OV-02 / FR-IN-01"
app: web
status: done
priority: high
complexity: S
github_issue: null
dependencies: []
assigned_to: null
---

# TASK-WEB-001: Fix Ringkasan truncations, InspeksiRegister ID wrapping, and DemoTour dock

> **Milestone:** [M001 — UX & Demo Polish](../milestones/M001-ux-demo-polish.md)  
> **PRD Reference:** `FR-OV-02`, `FR-IN-01`  
> **Design Doc:** [01-ux-product-audit.md](../design/01-ux-product-audit.md)

---

## Objective

Resolve text truncation in `Ringkasan` *Kendala Operasional* cards, prevent monospace reference ID wrapping in `InspeksiRegister`, and dock the minimized `DemoTour` pill so it never overlaps table rows or unit lists.

---

## Acceptance Criteria

- [ ] AC1: `Ringkasan.tsx` *Kendala Operasional* block and target footer wrap cleanly without mid-word `truncate` ellipsis.
- [ ] AC2: `InspeksiRegister.tsx` `Referensi` column uses `minWidth="175px"` and `whitespace-nowrap` so `INSP-NW-2026-0151` renders on a single line.
- [ ] AC3: `DemoTour.tsx` minimized trigger sits cleanly in the sidebar footer or topbar without overlapping page content.
- [ ] AC4: `cd app && npm run build` passes with zero TypeScript errors.

---

## Technical Notes

- Related files: `app/src/pages/Ringkasan.tsx`, `app/src/pages/InspeksiRegister.tsx`, `app/src/demo/DemoTour.tsx`, `app/src/layout/AppShell.tsx`.
