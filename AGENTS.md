# AGENTS.md

This file provides architectural context, commands, design rules, and development guidelines for AI agents working in this repository.

---

## 1. Project Overview

**"SiteOps" (CSEC)** is a front-end-only interactive demo (no backend server, no database) of a construction site operations and quality-control web/mobile app tailored for Indonesian small-to-midsize residential and commercial contractors.

The repository contains a single React SPA with two main modules:
1. **Web Dashboard**: Desktop-oriented management console (`/dashboard/*`) inside `AppShell`.
2. **Mobile Field App**: Phone-viewport simulator (`/field/*`) for site supervisors and QC engineers.
3. **Portal**: Landing launcher (`/`) to switch between Dashboard, Field App, and demo personas.

- **Source root**: All application code lives inside [`app/`](file:///Users/mrkahvi/android-projects/csec/app).
- **Specs & PRD**: Reference [`site_operations_dashboard_prd.md`](file:///Users/mrkahvi/android-projects/csec/site_operations_dashboard_prd.md), [`field_operations_app_prd.md`](file:///Users/mrkahvi/android-projects/csec/field_operations_app_prd.md), and [`DESIGN.md`](file:///Users/mrkahvi/android-projects/csec/DESIGN.md).
- **Agent skills**: Located in `.agents/skills/` (including `webapp-ui-polish`).

---

## 2. Setup & Build Commands

All development and build commands **must be run inside the `app/` directory**:

```bash
cd app
```

### Essential Commands

| Command | Action | Notes |
| :--- | :--- | :--- |
| `npm install` | Install dependencies | Use `npm` (`package-lock.json` is the source of truth; ignore untracked `pnpm-lock.yaml`). |
| `npm run dev` | Start Vite dev server | Serves at `http://localhost:5173`. |
| `npm run build` | Full typecheck & production build | Runs `tsc -b && vite build`. Output in `app/dist`. |
| `npm run preview` | Preview production build | Serves `dist/` at `http://localhost:4173`. |

> [!IMPORTANT]
> **Strict TypeScript Rules**: `tsconfig.json` enforces `noUnusedLocals` and `noUnusedParameters`. Any unused import, parameter, or dead variable will cause `npm run build` to fail. Always verify with `npm run build` before completing tasks.

### Screenshot & Verification Scripts

Playwright automation scripts exist in `app/scripts/` to capture UI screenshots and assert zero console/runtime errors:

```bash
# Requires dev server or preview running (defaults to http://localhost:4173; override via BASE_URL)
node scripts/shoot-pages.mjs    # Dashboard pages
node scripts/shoot-field.mjs    # Field mobile screens
node scripts/shoot-states.mjs   # Modals and state transitions
```
Output screenshots are written to `app/scripts/shots/`.

### Deployment

Configured in `firebase.json` for Firebase Hosting:
- Site: `siteops-exec`
- Public directory: `app/dist`
- Single-page application rewrite to `/index.html`.

---

## 3. Architecture & Routing

### Routing (`HashRouter`)
- Defined in [`app/src/App.tsx`](file:///Users/mrkahvi/android-projects/csec/app/src/App.tsx).
- Uses `HashRouter` deliberately so the demo can run from static file systems or any static hosting path without server rewrite configuration.
- **URLs include hash fragments**: e.g., `http://localhost:5173/#/dashboard/proyek/naw` or `http://localhost:5173/#/field/inspections`.
- **Deep-linking in ProyekDetail**: Supports tab switching via search params: `?tab=ringkasan|inspeksi|temuan|titik|aktivitas` and `?titik=<id>`.

### Provider Hierarchy
```
DemoProvider (replaces login, manages persona, scenario mutations, tour)
  └── ToastProvider (transient notifications)
        └── HashRouter
              ├── / (Portal launcher)
              ├── /dashboard/* (AppShell > Sidebar, Topbar, pages)
              └── /field/* (FieldProvider > phone frame, screen stack)
```

### State & Mock Data
- **Single Source of Truth**:
  - Dashboard: [`app/src/demo/data.ts`](file:///Users/mrkahvi/android-projects/csec/app/src/demo/data.ts) contains all mock projects (`PROJECTS`), units, inspections (`INSPECTIONS`), findings (`FINDINGS`), activities, and project health records.
  - Field App: [`app/src/field/data.ts`](file:///Users/mrkahvi/android-projects/csec/app/src/field/data.ts) contains field-specific work items (`F_WIRS`), findings, and offline queues.
- **Simulated Latency**: Pages use `useSimulatedLoading()` to show skeleton loading states realistically.
- **Tour & Demo Acts**: [`app/src/demo/demoSteps.ts`](file:///Users/mrkahvi/android-projects/csec/app/src/demo/demoSteps.ts) and `DemoTour.tsx` drive guided walkthroughs across predefined "Acts".

---

## 4. UI Standards & Data Tokenization Rules

### No Prose / Narrative Text for Work Items (Critical)
Per `.agents/skills/webapp-ui-polish` (Pattern 8), **never** store or render inspection items, next actions, or findings as long free-text sentences.

- **Inspection Records** must contain discrete metadata tokens:
  ```ts
  {
    discipline: 'STRUKTUR' | 'ARSITEKTUR' | 'MEP',
    activityType: 'Pembesian Balok & Pelat',
    targetScope: 'Unit A-05 · Lantai 2',
    nextAction: {
      actionType: 'Verifikasi Hasil Perbaikan',
      component: 'Selimut Beton',
      assignee: 'Sari Wulandari',
      targetDays: 1
    }
  }
  ```
- **Finding Records** must structure defects as:
  ```ts
  {
    defectType: 'Selimut Beton Kurang',
    element: 'Balok B2 As 3-4',
    trade: 'Struktur Beton',
    targetScope: 'Unit A-05 · Lantai 2'
  }
  ```
- **Rendering**: In tables, lists, and cards, render discrete `<Badge>`, `<StatusBadge>`, and chip components. **Do not** concatenate them into unstructured sentences or dot-separator (`·`) prose blocks.

### Domain Vocabulary & Status Mapping
- Centralized in [`app/src/components/status.ts`](file:///Users/mrkahvi/android-projects/csec/app/src/components/status.ts).
- Always map statuses through `INSPECTION_STATUS`, `FINDING_STATUS`, `HOLD_POINT_STATUS`, etc.
- Never hardcode raw status text or arbitrary colors in page templates; use semantic status tokens.

### Terminology & Framing Guardrails
- **Target Audience**: Residential / ruko mid-size building contractors in Indonesia.
- **Language**: Indonesian for all user-facing copy; code identifiers mix English and Indonesian.
- **Jargon Filter**: Avoid enterprise heavy-civil QA/QC acronyms (ITP, NCR, WIR, Hold Point) in primary user-facing labels. Use practical terms:
  - *Pemeriksaan* (instead of formal Inspection Request / WIR)
  - *Temuan & Perbaikan* (instead of NCR)
  - *Titik Kendali Mutu / Izin Lanjut* (instead of Hold Point)

### Styling & Design System
- Built on **Tailwind CSS v4** (`@tailwindcss/vite`) + Lucide icons ([`app/src/components/Icon.tsx`](file:///Users/mrkahvi/android-projects/csec/app/src/components/Icon.tsx)).
- Fonts: Inter Variable (with tabular numerals `tnum` for numbers, dates, codes) and JetBrains Mono for technical identifiers.
- Visual dials (per [`DESIGN.md`](file:///Users/mrkahvi/android-projects/csec/DESIGN.md)):
  - Subtle borders (`border-line-subtle`) preferred over heavy shadows.
  - Cobalt/Brand blue reserved for primary interactive states.
  - Minimal motion; instant and crisp feedback.
- Shared UI primitives in `app/src/components/ui/` (`Button`, `Badge`, `Card`, `Tabs`, `Timeline`, etc.).
