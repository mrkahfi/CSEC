# UX & Product Design Audit — SiteOps (Web Dashboard & Field App)

**Date:** 28 November 2026  
**Scope:** Full UX, UI, and product design audit of `Site Operations Dashboard (Web)` and `Field Operations App (Mobile)` against:
- `site_operations_dashboard_prd.md`
- `field_operations_app_prd.md`
- `DESIGN.md`

---

## 1. Executive Summary

### Strengths
- **Domain Authenticity:** Fluent Indonesian contractor terminology (*Ajukan Pemeriksaan*, *Temuan & Perbaikan*, *Izin Lanjut*, *Tahu Beton / Spacer 25 mm*) avoids heavy EPC jargon.
- **Workflow Integrity:** Realistic guardrails such as blocking *Persetujuan Lanjutan* (`TAHAP-NW-02`) until open findings are verified, and distinguishing *Perlu Klarifikasi* from *Temuan Mayor*.
- **Visual System:** Clean cool-slate palette, subtle 1px borders, tabular numbers (`tnum`), and monospace IDs (`Inter` + `JetBrains Mono`).

### Key Gaps
1. **Disconnected Demo State:** `DemoContext` (Web) and `FieldContext` (Mobile) use separate in-memory stores. Actions performed on mobile do not reflect on the web dashboard.
2. **Empty & Mismatched Seed Data (Mobile QC):** Switching to the QC persona on `RKO` (Ruko Grand Harmoni) lands on three consecutive empty states. Additionally, `INSP-NW-2026-0151` (*Rangka Kuda-kuda Baja Ringan*) renders concrete column/formwork checklist items (`cl-atp-01` mismatch).
3. **Truncation & Overlay Collisions:**
   - Web `Ringkasan` truncates *Kendala Operasional* details (`Pembesian Ba...`, `Verifikasi Spacer 2...`, `Target: [Unit A-05] Peng...`).
   - Web `InspeksiRegister` wraps 16-char IDs (`INSP-NW-2026-` / `0151`) and truncates `Tindakan berikutnya`.
   - Web `DemoTour` floating pill (`Demo Terpandu 1/9`) overlaps bottom-right table cells and unit cards.
   - Mobile `Ajukan Pemeriksaan` and `Gambar & Dokumen` truncate titles due to inline right badges.
4. **Form Ergonomics on Mobile:** *Laporan Harian* weather/site condition uses plain text inputs instead of tap-first chips; *Catat Kendala* and *Material Datang* lack simulated photo attachment controls.

---

## 2. Prioritized Action Plan

| ID | Area | Summary | Priority |
|:---|:---|:---|:---|
| `TASK-FIELD-001` | Field Data & QC Home | Fix `cl-atp-01` checklist items for roof truss; seed `RKO` & `GML` QC queue items; add cross-project/clarification visibility on QC Home | High |
| `TASK-FIELD-002` | Field UX & Forms | Fix card title truncations (`Inspections`, `Docs`); convert weather/site condition to tap-first chips in `Reports`; add simulated photo capture to `Catat Kendala` & `Material Datang` | High |
| `TASK-WEB-001` | Web Layout & Tour | Fix `Ringkasan` *Kendala Operasional* truncation; widen `Referensi` column (`175px`) in `InspeksiRegister`; dock `DemoTour` pill out of content area | High |
| `TASK-WEB-002` | Cross-Module Sync & Role Cues | Add role-aware action cues in `InspeksiRegister`/`KotakTindakan` and sync key Field → Dashboard events via `localStorage`/`BroadcastChannel` | Medium |
