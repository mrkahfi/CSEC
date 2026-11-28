# M002: UX Revamp, Visual Assets & Live Cross-Module Sync

**Status:** `Done`  
**Period:** 2026-11-28 → 2026-11-28  
**Apps / Packages Affected:** `app` (Web Dashboard + Field Operations App)  
**Linked Design Docs:** [01-ux-product-audit.md](../design/01-ux-product-audit.md)  
**Linked Tasks:** See [TASK-INDEX.md](../tasks/TASK-INDEX.md) under `M002`.

---

## 1. Summary

Completes the remaining Tier 1–3 recommendations from the UX & Product Design Audit:
- Visual hierarchy between Volume and Action/Bottleneck KPI tiles in `Ringkasan`, inline quick actions in `KotakTindakan`, and expanded contractor report previews (*Rekap Mingguan* & *Punch List Serah Terima*) in `Laporan`.
- Tap-first manpower `+/-` steppers in mobile `Reports`, cross-project visibility toggle (`Semua Proyek`) on `QcHome`, and `verification_pending` finding seed for `RKO`/`GML`.
- Real construction site photo assets replacing generic grey camera placeholder boxes across `PhotoThumb`, `EvidenceChip`, and `EvidenceViewerModal`.
- Live cross-module synchronization between `FieldContext` (Mobile) and `DemoContext` (Web) via `BroadcastChannel` + `localStorage`.
