---
id: TASK-FIELD-002
title: "Fix mobile card truncations and add tap-first inputs + photo capture"
milestone: M001
prd_ref: "FO-11 / FO-18 / FO-33 / FO-36 / FO-37"
app: field
status: done
priority: high
complexity: M
github_issue: null
dependencies: []
assigned_to: null
---

# TASK-FIELD-002: Fix mobile card truncations and add tap-first inputs + photo capture

> **Milestone:** [M001 — UX & Demo Polish](../milestones/M001-ux-demo-polish.md)  
> **PRD Reference:** `FO-11`, `FO-18`, `FO-33`, `FO-36`, `FO-37`  
> **Design Doc:** [01-ux-product-audit.md](../design/01-ux-product-audit.md)

---

## Objective

Eliminate title truncation in `Ajukan Pemeriksaan` and `Gambar & Dokumen`, replace plain text weather/site-condition inputs in `Laporan Harian` with tap-first chips, and add simulated photo attachment controls to `Catat Kendala` and `Material Datang`.

---

## Acceptance Criteria

- [ ] AC1: `Ajukan Pemeriksaan` (`ChecklistPicker` in `Inspections.tsx`) and `Gambar & Dokumen` (`Docs.tsx`) display full titles without mid-word truncation by stacking metadata badges above or below the title.
- [ ] AC2: `ReportWizard` Step 1 (`Reports.tsx`) provides one-tap chips for weather (`Cerah`, `Berawan`, `Hujan Ringan`, `Hujan Lebat`) and site condition (`Kering`, `Becek`, `Tergenang`, `Akses Terbatas`).
- [ ] AC3: `Catat Kendala` and `Material Datang` screens include a simulated photo capture/attachment control (`+ Lampirkan Foto`).
- [ ] AC4: `cd app && npm run build` passes with zero TypeScript errors.

---

## Technical Notes

- Related files: `app/src/field/screens/Inspections.tsx`, `app/src/field/screens/Docs.tsx`, `app/src/field/screens/Reports.tsx`, `app/src/field/screens/More.tsx` (or wherever `Kendala` / `Material` forms live).
