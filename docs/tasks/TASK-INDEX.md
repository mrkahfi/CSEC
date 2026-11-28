# 📋 csec — Task Index

> **For agents:** Read this when planning work, decomposing PRD requirements into tasks,  
> or checking what is already in progress. Use `TASK-TEMPLATE.md` to create new task files.  
> Run `python3 scripts/gh_create_issues.py` to sync unlinked tasks to GitHub Issues.  
> **Task Pickup:** When told to pick up or start execution on any task(s), immediately mark the row status to `🔄` and update the task file frontmatter to `status: in-progress`.  
> **Routing tier:** 5 (task planning and work breakdown).

---

## Domain Codes

<!-- PROJECT: keep in sync with docs/PROJECT-MAP.md (that file is the source of truth). -->

| Code | Scope |
|:---|:---|
| `WEB` | `app/src/pages`, `app/src/demo`, `app/src/layout` |
| `FIELD` | `app/src/field` |
| `INFRA` | `app/scripts/`, `firebase.json` |

## Status Legend

| Symbol | Status | Meaning |
|:---:|:---|:---|
| 📋 | `todo` | Defined, not started |
| 🔄 | `in-progress` | Active development |
| ✅ | `done` | Implemented and verified |
| ⏸️ | `deferred` | Moved to a later milestone |
| ❌ | `cancelled` | No longer needed |

## Complexity Legend

| Code | Meaning |
|:---:|:---|
| `S` | Hours |
| `M` | 1–2 days |
| `L` | 3–5 days |
| `XL` | Sprint |

---

# Milestones

<!-- PROJECT: one `## MXXX — <Title>` section per milestone, each with a task
     table. Row format:
     | [TASK-<CODE>-NNN](./<subdir>/file.md) | Title | REQ-XX-NNN | 🔴/🟠/🟡 | S/M/L/XL | 📋 | — |
     Last column = linked GitHub issue (filled by scripts/gh_create_issues.py). -->

## M001 — UX & Demo Polish

> Milestone doc: [M001-ux-demo-polish.md](../milestones/M001-ux-demo-polish.md)

| Task | Title | PRD Ref | Priority | Complexity | Status | Issue |
|:---|:---|:---|:---:|:---:|:---:|:---:|
| [TASK-FIELD-001](./field/TASK-FIELD-001-qc-checklist-and-queue.md) | Fix QC checklist mismatch and seed QC queue across projects | FO-06 / FO-24 | 🔴 | S | ✅ | — |
| [TASK-FIELD-002](./field/TASK-FIELD-002-mobile-ergonomics-and-truncations.md) | Fix mobile card truncations and add tap-first inputs + photo capture | FO-11 / FO-18 / FO-33 | 🔴 | M | ✅ | — |
| [TASK-WEB-001](./web/TASK-WEB-001-web-layout-and-tour-dock.md) | Fix Ringkasan truncations, InspeksiRegister ID wrapping, and DemoTour dock | FR-OV-02 / FR-IN-01 | 🔴 | S | ✅ | — |
| [TASK-WEB-002](./web/TASK-WEB-002-role-cues-and-cross-module-sync.md) | Add role-aware row cues and cross-module Field-to-Dashboard sync | FR-NO-01 / FR-IN-05 | 🟠 | M | ✅ | — |

---

## M002 — UX Revamp, Visual Assets & Live Cross-Module Sync

> Milestone doc: [M002-ux-revamp-and-live-sync.md](../milestones/M002-ux-revamp-and-live-sync.md)

| Task | Title | PRD Ref | Priority | Complexity | Status | Issue |
|:---|:---|:---|:---:|:---:|:---:|:---:|
| [TASK-WEB-003](./web/TASK-WEB-003-kpi-hierarchy-actions-and-reports.md) | Differentiate KPI hierarchy, add KotakTindakan quick actions, expand Laporan previews | FR-OV-01 / FR-NO-01 / FR-RE-01 | 🟠 | M | ✅ | — |
| [TASK-FIELD-003](./field/TASK-FIELD-003-steppers-and-qc-cross-project.md) | Add manpower steppers, QcHome cross-project toggle, and RKO verification seed | FO-06 / FO-12 | 🟠 | S | ✅ | — |
| [TASK-FIELD-004](./field/TASK-FIELD-004-real-site-photo-assets.md) | Replace camera placeholders with realistic construction site photo assets | FO-32 / FR-ID-07 | 🟠 | M | ✅ | — |
| [TASK-WEB-004](./web/TASK-WEB-004-broadcast-channel-live-sync.md) | Unify FieldContext and DemoContext via BroadcastChannel live sync | PRD §18 | 🟡 | M | ✅ | — |

---

## M003 — Total Demo Redesign & Unified Reactive Architecture

> Milestone doc: [M003-total-demo-redesign.md](../milestones/M003-total-demo-redesign.md)

| Task | Title | PRD Ref | Priority | Complexity | Status | Issue |
|:---|:---|:---|:---:|:---:|:---:|:---:|
| [TASK-WEB-005](./web/TASK-WEB-005-unified-reactive-store.md) | Build unifiedStore bridging FieldContext and DemoContext records live | PRD §18 / FR-AU-01 | 🔴 | L | ✅ | — |
| [TASK-WEB-006](./web/TASK-WEB-006-redesign-portal-and-web-command-center.md) | Redesign Portal, Split-Screen Studio, Ringkasan Command Strip & Unit Matrix | FR-OV-01 / FR-OV-02 | 🔴 | L | ✅ | — |
| [TASK-FIELD-005](./field/TASK-FIELD-005-redesign-mobile-home-and-before-after.md) | Redesign Mobile Field Home, Quick Progress & Before/After QC Verification | FO-05 / FO-06 / FO-30 | 🔴 | M | ✅ | — |
| [TASK-WEB-007](./web/TASK-WEB-007-wire-detail-pages-to-live-store.md) | Wire InspeksiDetail, TemuanDetail, and ProyekDetail to live useDemo store | PRD §18 / FR-ID-01 | 🔴 | M | ✅ | — |
| [TASK-WEB-008](./web/TASK-WEB-008-fix-split-presentation-story-routes.md) | Fix SplitPresentation Story Stepper routes to valid record IDs | PRD §18 | 🔴 | S | ✅ | — |
