import {
  createContext, useCallback, useContext, useMemo, useState, type ReactNode,
} from 'react'
import { normalizeProjectId } from '@/demo/data'
import { publishFieldSync } from '@/demo/syncBridge'
import { mutateUnifiedOverlay, resetUnifiedOverlay } from '@/demo/unifiedStore'
import type { FindingStatusId, InspectionStatusId } from '@/components/status'
import {
  F_ACTIVITIES, F_EVENTS, F_FINDINGS, F_INBOX, F_REPORTS, F_INSPECTIONS,
  type FActivity, type FEvent, type FFinding, type FInboxItem, type FReport, type FInspection,
  type PersonaId,
} from '@/field/data'

/* ============================================================
 * STATE DEMO FIELD OPERATIONS (PRD Field Ops §19)
 * ------------------------------------------------------------
 * Aksi demo mengubah salinan seed di memori: kirim laporan,
 * ajukan inspeksi, catat keputusan QC, tanggapi temuan,
 * verifikasi perbaikan. Reset mengembalikan keadaan awal.
 * Persona & proyek aktif bertahan antar muat ulang.
 * ============================================================ */

interface DemoState {
  inspections: FInspection[]
  findings: FFinding[]
  reports: FReport[]
  activities: FActivity[]
  events: FEvent[]
  inbox: FInboxItem[]
}

interface FieldState extends DemoState {
  persona: PersonaId
  setPersona: (p: PersonaId) => void
  projectId: string
  setProjectId: (id: string) => void
  /** Ubah siap-pakai: setInspections((list) => ...) untuk alur layar tertentu. */
  setInspections: React.Dispatch<React.SetStateAction<FInspection[]>>
  setFindings: React.Dispatch<React.SetStateAction<FFinding[]>>
  setReports: React.Dispatch<React.SetStateAction<FReport[]>>
  setActivities: React.Dispatch<React.SetStateAction<FActivity[]>>
  setEvents: React.Dispatch<React.SetStateAction<FEvent[]>>
  setInbox: React.Dispatch<React.SetStateAction<FInboxItem[]>>
  /** Pulihkan skenario ke titik awal (PRD §19.17). */
  resetDemo: () => void
  /** Naik tiap reset — kunci ulang animasi/komponen. */
  epoch: number
}

const PERSONA_KEY = 'csec-field-persona'
const PROJECT_KEY = 'csec-field-project'

const seed = (): DemoState => ({
  inspections: structuredClone(F_INSPECTIONS),
  findings: structuredClone(F_FINDINGS),
  reports: structuredClone(F_REPORTS),
  activities: structuredClone(F_ACTIVITIES),
  events: structuredClone(F_EVENTS),
  inbox: structuredClone(F_INBOX),
})

function initial<T>(key: string, fallback: T, valid: (v: string) => boolean): T {
  try {
    const saved = localStorage.getItem(key)
    if (saved && valid(saved)) return saved as unknown as T
  } catch { /* penyimpanan tidak tersedia */ }
  return fallback
}

const FieldContext = createContext<FieldState | null>(null)

export function useField() {
  const ctx = useContext(FieldContext)
  if (!ctx) throw new Error('useField harus dipakai di dalam FieldProvider')
  return ctx
}

export function FieldProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(seed)
  const [persona, setPersonaState] = useState<PersonaId>(() =>
    initial<PersonaId>(PERSONA_KEY, 'engineer', (v) => v === 'engineer' || v === 'qc'))
  const [projectId, setProjectIdState] = useState<string>(() =>
    normalizeProjectId(initial<string>(PROJECT_KEY, 'naw', (v) => ['naw', 'rko', 'gml', 'aru', 'ks', 'jk'].includes(v))))
  const [epoch, setEpoch] = useState(0)

  const persist = (key: string, value: string) => {
    try { localStorage.setItem(key, value) } catch { /* abaikan */ }
  }

  const setPersona = useCallback((p: PersonaId) => {
    setPersonaState(p)
    persist(PERSONA_KEY, p)
  }, [])

  const setProjectId = useCallback((id: string) => {
    const norm = normalizeProjectId(id)
    setProjectIdState(norm)
    persist(PROJECT_KEY, norm)
  }, [])

  const resetDemo = useCallback(() => {
    setState(seed())
    setEpoch((e) => e + 1)
    resetUnifiedOverlay()
    publishFieldSync({ type: 'demo_reset', at: new Date().toISOString() })
  }, [])

  const value = useMemo<FieldState>(
    () => ({
      ...state,
      persona, setPersona,
      projectId, setProjectId,
      setInspections: (updater) => setState((s) => {
        const next = typeof updater === 'function' ? (updater as (w: FInspection[]) => FInspection[])(s.inspections) : updater
        const changed = next.find((n, idx) => s.inspections[idx]?.status !== n.status)
        if (changed) {
          const inspStatus = changed.status === 'accepted' ? 'accepted' : changed.status === 'correction_required' ? 'correction' : 'review'
          const mappedStatus: InspectionStatusId =
            changed.status === 'accepted' ? 'accepted'
              : changed.status === 'correction_required' ? 'correction_required'
                : changed.status === 'clarification_required' ? 'clarification_required'
                  : 'submitted'
          const now = new Date().toISOString()
          mutateUnifiedOverlay((prev) => ({
            ...prev,
            inspectionStatusByRef: { ...prev.inspectionStatusByRef, [changed.ref]: mappedStatus },
            addedActivities: [
              {
                id: `sync-act-${Date.now()}`,
                at: now,
                actor: changed.inspector ?? changed.submitter,
                role: 'Tim Lapangan',
                projectId: changed.projectId,
                ref: changed.ref,
                kind: mappedStatus === 'accepted' ? 'accepted' : mappedStatus === 'correction_required' ? 'correction' : 'review',
                title: `${changed.ref}: ${changed.title} diperbarui (${mappedStatus})`,
                impact: true,
                link: `/dashboard/inspeksi`,
              },
              ...prev.addedActivities,
            ],
            notices: [{ id: `n-${Date.now()}`, title: `${changed.ref} → ${changed.status}`, at: now, source: 'field' as const }, ...prev.notices].slice(0, 8),
          }))
          publishFieldSync({ type: 'inspection_updated', inspStatus, title: `${changed.ref} → ${changed.status}`, at: now })
        } else if (next.length > s.inspections.length) {
          const created = next[0]
          const now = new Date().toISOString()
          mutateUnifiedOverlay((prev) => ({
            ...prev,
            addedInspections: [
              {
                id: created.id,
                ref: created.ref,
                projectId: created.projectId,
                activityId: created.activityId,
                title: created.title,
                discipline: created.discipline,
                activityType: created.activityType,
                targetScope: created.targetScope ?? created.location,
                scope: created.portion,
                location: created.location,
                pointType: 'witness',
                checklistRef: created.checklistId,
                status: 'submitted',
                submittedAt: now,
                submitter: { name: created.submitter, org: 'PT Tri Daya Bangun', role: 'site_engineer' },
                reviewer: created.inspector ?? 'Rina Maharani',
                noticeHours: 24,
                nextAction: {
                  actionType: 'Review Checklist',
                  component: created.title,
                  label: 'Perlu review QC',
                  owner: created.inspector ?? 'Rina Maharani',
                },
                documents: [],
                checklist: [],
                evidence: [],
                linkedFindingIds: [],
                priorInspectionIds: [],
                timeline: [],
              },
              ...prev.addedInspections,
            ],
            notices: [{ id: `n-${Date.now()}`, title: `Pengajuan baru ${created.ref}`, at: now, source: 'field' as const }, ...prev.notices].slice(0, 8),
          }))
          publishFieldSync({ type: 'inspection_updated', inspStatus: 'review', title: `Pengajuan baru ${created.ref}`, at: now })
        }
        return { ...s, inspections: next }
      }),
      setFindings: (updater) => setState((s) => {
        const next = typeof updater === 'function' ? (updater as (f: FFinding[]) => FFinding[])(s.findings) : updater
        const changed = next.find((n, idx) => s.findings[idx]?.status !== n.status)
        if (changed) {
          const now = new Date().toISOString()
          const mappedStatus: FindingStatusId =
            changed.status === 'verified' ? 'closed'
              : changed.status === 'verification_pending' ? 'verification_pending'
                : 'action_in_progress'
          mutateUnifiedOverlay((prev) => ({
            ...prev,
            findingStatusByRef: { ...prev.findingStatusByRef, [changed.ref]: mappedStatus },
            notices: [{ id: `n-${Date.now()}`, title: `${changed.ref} → ${changed.status}`, at: now, source: 'field' as const }, ...prev.notices].slice(0, 8),
          }))
          publishFieldSync({ type: 'finding_updated', title: `${changed.ref} → ${changed.status}`, at: now })
        }
        return { ...s, findings: next }
      }),
      setReports: (updater) => setState((s) => {
        const next = typeof updater === 'function' ? (updater as (r: FReport[]) => FReport[])(s.reports) : updater
        if (next.length > s.reports.length) {
          const rep = next[0]
          const now = new Date().toISOString()
          mutateUnifiedOverlay((prev) => ({
            ...prev,
            addedReports: [
              {
                id: rep.id,
                ref: rep.ref,
                projectId: rep.projectId,
                at: rep.submittedAt ?? now,
                author: rep.author,
                authorOrg: 'PT Tri Daya Bangun',
                progressNote: `Laporan harian ${rep.dateLabel} dikirim dari lapangan.`,
                workSummary: rep.sections.work.map((w) => `${w.name} (${w.location})`),
                delays: [],
                flags: [],
                photoCount: rep.sections.work.length,
              },
              ...prev.addedReports,
            ],
            notices: [{ id: `n-${Date.now()}`, title: `${rep.ref} dikirim`, at: now, source: 'field' as const }, ...prev.notices].slice(0, 8),
          }))
          publishFieldSync({ type: 'report_submitted', title: `${rep.ref} dikirim dari lapangan`, at: now })
        }
        return { ...s, reports: next }
      }),
      setActivities: (updater) => setState((s) => ({ ...s, activities: typeof updater === 'function' ? (updater as (a: FActivity[]) => FActivity[])(s.activities) : updater })),
      setEvents: (updater) => setState((s) => ({ ...s, events: typeof updater === 'function' ? (updater as (e: FEvent[]) => FEvent[])(s.events) : updater })),
      setInbox: (updater) => setState((s) => ({ ...s, inbox: typeof updater === 'function' ? (updater as (i: FInboxItem[]) => FInboxItem[])(s.inbox) : updater })),
      resetDemo,
      epoch,
    }),
    [state, persona, projectId, setPersona, setProjectId, resetDemo, epoch],
  )

  return <FieldContext.Provider value={value}>{children}</FieldContext.Provider>
}
