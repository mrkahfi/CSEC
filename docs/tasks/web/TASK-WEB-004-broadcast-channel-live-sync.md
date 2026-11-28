---
id: TASK-WEB-004
title: "Unify FieldContext and DemoContext via BroadcastChannel live sync"
milestone: M002
prd_ref: "PRD §18"
app: web
status: done
priority: low
complexity: M
github_issue: null
---

# TASK-WEB-004: Cross-Module Field-to-Dashboard Live Sync

## Objective
Create a `BroadcastChannel` + `localStorage` sync bridge (`app/src/demo/syncBridge.ts`) so key Field App mutations (inspection outcomes, corrective action submissions, verifications, daily reports) propagate to the Web Dashboard `DemoContext` in real time.
