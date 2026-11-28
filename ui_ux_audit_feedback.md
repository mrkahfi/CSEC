# SiteOps (CSEC) — Senior UI/UX Design Audit & Restructure Feedback

**Reviewer**: Senior UI/UX Designer & Product Auditor  
**Scope**: Portal Launcher (`/`), Web Operations Dashboard (`/dashboard/*`), and Mobile Field App (`/field/*`)  
**Evidence Reviewed**: Rendered screenshots in `screenshots/` (`01`–`69`), `DESIGN.md`, `AGENTS.md`, and application source in `app/src/`.

---

## Executive Summary

SiteOps has a strong architectural foundation: clear domain framing for Indonesian residential/commercial contractors, disciplined semantic status tokens (`status.ts`), a realistic dual-surface demo (Web PM Console + Mobile Field App), and a clean Tailwind v4 light-mode palette (`DESIGN.md`).

However, auditing the rendered screens reveals **three systemic UI/UX issues**:

1. **Information Density & Truncation Collisions**: Several cards, KPI strips, and table cells attempt to fit too many side-by-side badges and long titles into narrow columns, causing mid-word clipping (`MENUNGGU PEMERIKSAA`, `TAHAP-NW-\n02`, `Unit A-\n01`, `Struktur Be`), redundant location strings, and truncated project names.
2. **Navigation & Mental Model Friction**: The top-level sidebar mixes portfolio-level oversight (*Ringkasan*, *Proyek*), cross-project queues (*Pemeriksaan*, *Temuan & Perbaikan*, *Kotak Tindakan*), and system utilities (*Laporan*, *Pengaturan Proyek*) without clear scoping cues, while *Kotak Tindakan* overlaps conceptually with *Pemeriksaan* and *Temuan*.
3. **Mobile vs. Desktop Redundancy & Hierarchy**: In the Field App, card titles truncate against status pills, and scope chips repeat the exact location line rendered immediately beneath them.

---

## 1. Quick Wins & Minor Improvements (High Impact, Low Effort)

### 1.1 Fix Clipped KPI Labels & Narrow Card Wrapping
- **Observed in**: `02-dashboard-ringkasan-overview.png`, `05-dashboard-proyek-detail-nirwana-ringkasan.png`
- **Issue**:
  - In *Ringkasan Portofolio*, the 7-column KPI strip clips `"MENUNGGU PEMERIKSAA"` and `"MENUNGGU PERSETUJUA"` at standard desktop widths (`1280px–1440px`).
  - Project health cards truncate titles (`Cluster Nawasen...`, `Pembangun...`, `Renovasi G...`) and wrap `TAHAP-NW-02` across two lines.
  - In *Proyek Detail → Status Unit & Area*, `Unit A-01` wraps to `Unit A-\n01`.
- **Recommendation**:
  - Use a responsive `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7` (or a 4+3 two-row Bento layout on `<1536px`) so KPI labels never clip.
  - Add `whitespace-nowrap shrink-0` to all ID/code chips (`TAHAP-NW-02`, `Unit A-01`, `F-NW-021`).
  - Allow project card titles to wrap up to 2 lines (`line-clamp-2`) instead of single-line ellipsis truncation, and place the status badge on its own top meta row above the title.

### 1.2 Eliminate Redundant Scope + Location Strings
- **Observed in**: `12-dashboard-inspeksi-register-semua.png`, `45-field-engineer-daftar-inspeksi.png`
- **Issue**: Rows currently render a scope chip (`Unit B-02 · Atap`) *and* an adjacent/below location string (`Blok B — Unit B-02 · Atap`), repeating the same unit/floor twice.
- **Recommendation**: Split cleanly into **one** structured location hierarchy: `Blok B` (parent) + `Unit B-02` + `Atap` (or keep only the single normalized scope chip + sub-element like `Balok B2 sisi timur`).

### 1.3 Fix Table Column Overlap & Long Badge Clipping
- **Observed in**: `12-dashboard-inspeksi-register-semua.png`, `05-dashboard-proyek-detail-nirwana-ringkasan.png`
- **Issue**:
  - In *Register Pemeriksaan*, `Jenis pemeriksaan` (`Perlu Persetujuan Lanju`) clips against the `Status` column (`Terjadwal`) when `table-fixed` or tight column widths are used.
  - In *Isu Terbuka*, the trade badge (`Struktur Be`) clips next to `Menunggu Verifikasi`.
- **Recommendation**:
  - Use auto table layout with `min-w-` constraints and `flex-wrap gap-1.5` inside badge containers.
  - Shorten overly verbose badge labels (e.g., `"Perlu Persetujuan Lanjut"` → `"Tahap Kunci"` or `"Izin Lanjut"`).

### 1.4 Remove Bracketed Prefixes from Page Titles (`H1`)
- **Observed in**: `14-dashboard-inspeksi-detail-balok-pelat-nw0142.png`
- **Issue**: `[Unit A-05 · Lantai 2] Pembesian Balok & Pelat` uses raw bracket notation inside the main `H1`.
- **Recommendation**: Keep the `H1` clean (`Pembesian Balok & Pelat`) and render `Unit A-05` / `Lantai 2` as discrete metadata chips or in the breadcrumb/subtitle row directly underneath.

---

## 2. Major Component & Page Revamps

### 2.1 Ringkasan Portofolio (`Ringkasan.tsx`) — From Dense Cards to Actionable Triage
- **Current State**: Displays 7 equal-weight KPI tiles, 3 dense project cards (each containing progress bar, delta, blocker box, syarat chip, and target date), followed by *Isu Terbuka Prioritas* and *Milestone Berisiko*.
- **Critique**: Everything shouts for attention at once. A Project Manager opening the app needs to answer two questions in 5 seconds: *"Which project is behind/blocked today?"* and *"What requires my sign-off right now?"*
- **Revamp Proposal**:
  1. **Two-Tier KPI Strip**: Group the 7 metrics into **Portfolio Health** (3 cards: *Proyek Aktif*, *Unit Dikerjakan*, *Deviasi Progres*) and **Action Queue** (4 compact clickable pills that deep-link to filtered queues: *Menunggu Pemeriksaan*, *Perlu Perbaikan*, *Temuan Terbuka*, *Izin Lanjut*).
  2. **Streamlined Project Health Cards**:
     - Row 1: Project Code + Status Badge.
     - Row 2: Full Project Name (2-line max) + Location/PM.
     - Row 3: Progress bar (`54% / 58% rencana`, `-4 poin`).
     - Row 4: Single-line **Primary Blocker** banner (red/amber tint) with a direct CTA (`Tinjau →`) instead of nesting 3 different chips inside a sub-card.

### 2.2 Inspeksi Detail (`InspeksiDetail.tsx`) — Clearer Split Between Evidence, Checklist, and Decision
- **Current State**: A 2-column grid where the left column mixes *Detail Pengajuan*, *Checklist & Sumber Persyaratan*, and *Bukti*, while the right column stacks *Status & Keputusan* and *Tahap Kunci Terkait*.
- **Critique**:
  - In `Detail pengajuan`, `ACUAN PEMERIKSAAN` places an amber status pill (`Perlu Persetujuan Lanjut`) next to a narrow 3-line text block (`Checklist Struktur Beton · Item 4.2`), creating awkward vertical imbalance.
  - The primary decision action (`Diteruskan ke pemeriksa` / disabled button) sits at the top-left under the title, disconnected from the right-hand *Status & keputusan* panel.
- **Revamp Proposal**:
  - Move the primary role-contextual CTA (*Putuskan Pemeriksaan* / *Teruskan ke Pemeriksa* / *Ajukan Ulang*) **inside** the sticky right-hand *Status & Keputusan* card so context and action live together.
  - Convert *Detail pengajuan* into a clean 2-column key-value grid with consistent label alignment and no mixed inline status pills.

### 2.3 Mobile Field App Cards (`Home.tsx`, `Work.tsx`, `Inspections.tsx`)
- **Observed in**: `35-field-engineer-beranda.png`
- **Issue**: Putting the status badge (`Berlangsung`) on the same horizontal flex row as the card title forces titles like `Pembesian balok & pelat Uni...` to truncate after 3 words on a `390px` phone screen.
- **Revamp Proposal**:
  - Adopt a **Top-Meta Row** pattern on all mobile cards:
    - **Row 1**: `[ID / Trade Chip]` on left, `[Status Badge]` on right.
    - **Row 2**: Full `title` (up to 2 lines, never truncated to 3 words).
    - **Row 3**: Location / Subcontractor metadata.
    - **Row 4**: Progress bar or latest update note.

---

## 3. Whole-App Layout & Navigation Restructure

### 3.1 Clarify Dashboard Navigation Architecture (`Sidebar.tsx`)
Currently, the sidebar has 8 items across 3 groups:
- **Portofolio**: `Ringkasan`, `Proyek`
- **Pekerjaan**: `Pemeriksaan (9)`, `Temuan & Perbaikan (3)`, `Kotak Tindakan (6)`, `Aktivitas`
- **Lainnya**: `Laporan`, `Pengaturan Proyek`

**Structural Issues**:
1. **`Kotak Tindakan` vs `Pemeriksaan` + `Temuan`**: Users have to guess whether to check *Kotak Tindakan* or *Pemeriksaan*/*Temuan*. *Kotak Tindakan* is essentially a personal "My Pending Tasks" inbox, whereas *Pemeriksaan* and *Temuan* are global registers.
2. **Project Context Switching**: When viewing a specific project (`Cluster Nawasena`), there is no persistent project switcher in the top bar or sub-nav, forcing users back to *Proyek* or *Ringkasan*.
3. **Top Demo Tour Bar**: The persistent 9-step demo tour bar (`DEMO 1/9`) consumes ~44px of vertical height above every page header, pushing content down.

**Recommended Restructure**:
1. **Promote `Kotak Tindakan` to the top as "Tindakan Saya" (or merge into a split Inbox/Triage view)** so the sidebar clearly separates:
   - **Beranda & Antrean**: `Ringkasan`, `Tindakan Saya (6)`
   - **Operasional Proyek**: `Proyek (3)` *(with expandable quick-jump to active projects)*, `Pemeriksaan (9)`, `Temuan & Perbaikan (3)`
   - **Catatan & Arsip**: `Laporan Harian`, `Log Aktivitas`, `Pengaturan`
2. **Add a Compact Project Filter Pill in the Topbar** (next to Search `⌘K`) so PMs can scope *Ringkasan*, *Pemeriksaan*, and *Temuan* to a single project globally without losing context.
3. **Make the Demo Tour Bar Collapsible/Floating** (a compact pill in the bottom-right or top-right) when not actively playing, reclaiming vertical screen real estate for actual operational tables.

### 3.2 Field App Navigation (`field/App.tsx`)
- Currently uses a 5-tab bottom bar: `Beranda`, `Pekerjaan`, `Pemeriksaan`, `Inbox`, `Lainnya`.
- **Feedback**:
  - `Temuan & Perbaikan` is buried or accessed via *Beranda* / *Lainnya* for Engineers, even though resolving defects is a daily field loop.
  - **Suggestion**: Consider replacing `Pekerjaan` (or merging `Pekerjaan` + `Laporan Harian` into a unified `Progres` tab) or surfacing `Temuan` as a top-level segment inside `Pemeriksaan & Temuan` (2-tab segmented control at the top: `Pemeriksaan` | `Temuan`) so both QC and Site Engineers have 1-tap access to open defects from the bottom bar.

---

## 4. Status of Recent Polish Pass (Already Applied)

During the follow-up cleanup pass in `app/src/`, the following UI slops and consistency bugs were already resolved and verified via `npm run build` and Playwright (`shoot-pages.mjs`, `shoot-states.mjs`, `shoot-field.mjs`):

- **Dot-Separator (`·`) Elimination**: Replaced concatenated dot-separator metadata in `Ringkasan`, `Laporan`, `ProyekDetail`, `InspeksiRegister`, `TemuanDetail`, `SearchPalette`, `EvidenceViewerModal`, `UnitDetailModal`, and Field `Inspections`/`Findings` with structured `<Badge>` chips and flex-wrap layouts.
- **Dynamic Deep-Linking**: Fixed hardcoded inspection/finding IDs in `UnitDetailModal.tsx` to resolve dynamically from `INSPECTIONS` and `FINDINGS`; added `?tab=titik` alias handling in `ProyekDetail.tsx`.
- **Data & Label Consistency**: Synced `EvidenceViewerModal` tab state on re-open, replaced `alert()` with toast feedback, aligned document/spec references (`LHR-NAW-1030`, `SPEC-NW-01`, `LT.2 BALOK B2`), removed the redundant `P1` badge on `Laporan` nav, and guarded duplicate reviewer/external authority display in `InspeksiDetail`.
- **Table & Grid Responsiveness**: Switched `ProyekDetail` and `InspeksiRegister` tables from `table-fixed` to auto layout with `minWidth`, widened the project selector in `Pengaturan`, and adjusted KPI grid breakpoints in `Ringkasan`.
