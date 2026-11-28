---
id: TASK-WEB-005
title: "Build unifiedStore bridging FieldContext and DemoContext records live"
milestone: M003
prd_ref: "PRD §18 / FR-AU-01"
app: web
status: done
priority: high
complexity: L
github_issue: null
---

# TASK-WEB-005: Unified Reactive Store

Create `app/src/demo/unifiedStore.ts` storing live mutations for `inspections`, `findings`, `dailyReports`, `activities`, and `controlPoints` in `localStorage` + `BroadcastChannel`, and wire `DemoContext` and `FieldContext` so every Field App action updates Web Dashboard tables, counts, and hold-point states in real time.
