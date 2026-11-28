---
id: TASK-FIELD-003
title: "Add manpower steppers, QcHome cross-project toggle, and RKO verification seed"
milestone: M002
prd_ref: "FO-06 / FO-12"
app: field
status: done
priority: medium
complexity: S
github_issue: null
---

# TASK-FIELD-003: Manpower Steppers, QcHome Cross-Project Toggle & RKO Verification Seed

## Objective
1. Replace plain numeric input for manpower counts in `Reports.tsx` Step 2 with tap-first `+/-` steppers.
2. Add a *"Semua Proyek"* / *"Proyek Aktif"* scope toggle on `QcHome` in `Home.tsx` so QC inspectors never hit dead ends.
3. Seed a `verification_pending` finding on `rko` in `field/data.ts` so `Verifikasi perbaikan` has live actionable data across projects.
