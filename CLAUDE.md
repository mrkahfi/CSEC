# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Front-end-only interactive demo (no backend, no tests) of "SiteOps" / CSEC: a construction site operations & quality-control product for Indonesian small/mid-size building contractors. Two modules in one SPA: a web **Dashboard** and a mobile **Field App** rendered inside a phone frame. All data is mock. Specs live in `site_operations_dashboard_prd.md`, `field_operations_app_prd.md`, and visual direction in `DESIGN.md` (read these before UI work; code comments cite PRD sections like "PRD §15.1").

The app lives in `app/`; repo root only holds docs, `firebase.json`, and agent skills (`.agents/skills`, symlinked from `.claude/skills`).

## Commands (run from `app/`)

```bash
npm run dev        # vite dev server
npm run build      # tsc -b && vite build  (typecheck is the only static check; no lint, no test runner)
npm run preview    # serves dist at :4173
```

Both `package-lock.json` and an untracked `pnpm-lock.yaml` exist; use npm.

Screenshot scripts (Playwright, need `preview` or `dev` running; `BASE_URL` defaults to `http://localhost:4173`): `node scripts/shoot-pages.mjs`, `shoot-field.mjs`, `shoot-states.mjs`. They write to `app/scripts/shots/` and also report console/page errors, so use them to verify UI changes.

Deploy: Firebase Hosting site `siteops-exec`, public dir `app/dist`, SPA rewrite to `/index.html`.

## Architecture

- `src/App.tsx`: `HashRouter` (deliberate: demo opens from any static host/file without server config). Routes: `/` Portal, `/dashboard/*` (inside `AppShell`), `/field/*` (`FieldApp`). Providers: `DemoProvider` > `ToastProvider` > router.
- **Demo state** (`src/demo/`): `DemoContext` holds the active persona/role (replaces login), scenario state, and tour state. `demoSteps.ts` + `DemoTour.tsx` drive a guided tour grouped into "acts" (`DEMO_ACTS`). `data.ts` (~2.6k lines) is the single mock-data source: projects, units, inspections, findings, people. Pages read from it directly; there is no fetch layer. `useSimulatedLoading` fakes loading skeletons.
- **Status/domain vocabulary** lives in `src/components/status.ts` (role, inspection/finding/phase status, point types, each with tone + icon). UI uses structured tokens (discipline/activityType/targetScope IDs) rendered through these maps, not free-text prose strings. Add new statuses there, not inline.
- **Dashboard** (`src/pages/*`, `src/layout/*`): pages are named in Indonesian (Ringkasan, Proyek, Inspeksi, Temuan, KotakTindakan, Aktivitas, Laporan, Pengaturan). `layout/Sidebar` `NAV` defines navigation.
- **Field App** (`src/field/`): separate mini-app with its own `FieldProvider`/`useField` (screen stack, persona), `screens/*`, `TopBar`/`BackButton`. Personas (`PERSONAS`) are Site Engineer and QC Inspector.
- **Shared UI kit** in `src/components/ui/` (CVA + `cn()` from `lib/cn`, Tailwind v4 via `@tailwindcss/vite`, lucide icons through `components/Icon`). Reuse these primitives; shared modals (`EvidenceViewerModal`, `UnitDetailModal`, `GlossaryModal`) are in `src/components/`.
- Path alias `@/` maps to `src/`. TS is strict with `noUnusedLocals`/`noUnusedParameters`, so unused imports fail the build.

## Conventions

- UI copy and domain identifiers are Indonesian; code identifiers/comments mix Indonesian and English. Match surrounding file.
- Current product framing is residential/ruko mid-size contractors; recent commits deliberately removed formal QA/QC jargon (ITP/NCR/WIR framing) from the demo. Don't reintroduce it.
- Fonts: Inter Variable (tabular numbers for quantities/dates) and JetBrains Mono for technical IDs. Palette/dials in `DESIGN.md`: borders over shadows, cobalt only for primary/active states, minimal motion.
- `.agents/skills/webapp-ui-polish` exists for UI polish passes (not symlinked into `.claude/skills`, so read it directly).
