# M001: UX & Demo Polish

**Status:** `In Progress`  
**Period:** 2026-11-28 → Ongoing  
**Apps / Packages Affected:** `app` (Web Dashboard + Field Operations App)  
**Linked Design Docs:** [01-ux-product-audit.md](../design/01-ux-product-audit.md)  
**Linked Tasks:** See [TASK-INDEX.md](../tasks/TASK-INDEX.md) under `M001`.

---

## 1. Summary

Resolves critical UX, data-seed, truncation, and cross-module state synchronization gaps identified during the comprehensive UX & Product Design Audit of SiteOps (Web Dashboard & Mobile Field App).

---

## 2. Motivation & Problem Statement

During audit verification against `site_operations_dashboard_prd.md` and `field_operations_app_prd.md`, several high-visibility demo blockers were found:
- Switching to the QC Inspector persona on `RKO` showed three consecutive empty states.
- Roof truss inspection `INSP-NW-2026-0151` displayed concrete column/formwork checklist items.
- Web `Ringkasan` *Kendala Operasional* and `InspeksiRegister` IDs truncated or wrapped awkwardly, while the floating `Demo Terpandu` pill overlapped table cells.
- Mobile forms lacked tap-first controls and photo attachments, and Field/Web contexts did not sync.
