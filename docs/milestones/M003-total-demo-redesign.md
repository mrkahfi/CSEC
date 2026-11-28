# M003: Total Demo Redesign & Unified Reactive Architecture

**Status:** `Done`  
**Period:** 2026-11-28 → 2026-11-28  
**Apps / Packages Affected:** `app` (Portal, Web Dashboard, Mobile Field App)  
**Linked Design Docs:** [site_operations_dashboard_prd.md](../../site_operations_dashboard_prd.md), [field_operations_app_prd.md](../../field_operations_app_prd.md), [DESIGN.md](../../DESIGN.md)  
**Linked Tasks:** See [TASK-INDEX.md](../tasks/TASK-INDEX.md) under `M003`.

---

## 1. Summary

A ground-up redesign of the SiteOps interactive demo across Portal, Web Dashboard, and Mobile Field App, backed by a unified reactive data store (`unifiedStore.ts`) so every mobile field action mutates Web Dashboard records, KPI counts, timelines, and hold-point states in real time.

## 2. Key Pillars
1. **Unified Reactive Store (`unifiedStore.ts`):** Shared `localStorage` + `BroadcastChannel` state layer synchronizing `inspections`, `findings`, `controlPoints`, `dailyReports`, `activities`, and `actionItems` between Field App and Web Dashboard.
2. **Command-Center Portal & Split-Screen Studio (`Portal.tsx`, `SplitPresentation.tsx`):** Hero 1-click guided split-screen presentation with a synchronized 4-step live story bar.
3. **High-Contrast Web Dashboard Redesign (`Ringkasan.tsx`, `InspeksiRegister.tsx`, `TemuanRegister.tsx`, `KotakTindakan.tsx`, `Aktivitas.tsx`):**
   - Executive dark-slate Portfolio Command Card + 4 live Actionable Queue tiles.
   - Visual **Unit & Block Matrix** (`Blok A / B / C` & `Ruko 01–06`) on `Ringkasan`.
   - Reactive registers and inline quick-decision / verification actions.
4. **Role-Differentiated Mobile Field App Redesign (`Home.tsx`, `Findings.tsx`, `Inspections.tsx`):**
   - Daily Report hero status card, quick `+Progres` front cards, and Before/After photo comparison in QC verification.
