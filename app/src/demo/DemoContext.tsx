import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from 'react'
import { ROLE, type RoleId } from '@/components/status'
import { DEMO_STEPS } from '@/demo/demoSteps'
import { subscribeFieldSync, type FieldSyncEvent } from '@/demo/syncBridge'

/** Persona demo per peran: pengganti login (PRD §15.1). */
export const PERSONA: Record<RoleId, { name: string; org: string }> = {
  project_manager: { name: 'Andi Prasetyo', org: 'PT Tri Daya Bangun' },
  site_engineer: { name: 'Andi Pratama', org: 'PT Tri Daya Bangun' },
  qc_inspector: { name: 'Rina Maharani', org: 'PT Tri Daya Bangun' },
  quality_manager: { name: 'Rizky Hidayat', org: 'PT Tri Daya Bangun' },
  external: { name: 'Hendra Kusuma', org: 'Konsultan · PT Cipta Graha Konsultan' },
  viewer: { name: 'Maya Anggraini', org: 'Manajemen Operasi' },
}

export const DEFAULT_ROLE: RoleId = 'project_manager'

/** Peran terpilih bertahan antar muat ulang: presenter tidak perlu ganti ulang. */
const ROLE_KEY = 'csec-demo-role'
function initialRole(): RoleId {
  try {
    const saved = localStorage.getItem(ROLE_KEY) as RoleId | null
    if (saved && saved in ROLE) return saved
  } catch { /* penyimpanan tidak tersedia: pakai default */ }
  return DEFAULT_ROLE
}

/**
 * Halaman pendaratan per peran: manajemen ke portofolio,
 * peran proyek ke proyek tugasnya, pengawas ke kotak tindakan atau register.
 */
export const LANDING: Record<RoleId, string> = {
  project_manager: '/dashboard',
  site_engineer: '/dashboard/proyek/naw',
  qc_inspector: '/dashboard/tindakan',
  quality_manager: '/dashboard/inspeksi',
  external: '/dashboard/tindakan',
  viewer: '/dashboard',
}

export interface DemoScenarioState {
  inspStatus: 'review' | 'correction' | 'accepted'
  holdPointReleased: boolean
}

interface DemoState {
  role: RoleId
  setRole: (r: RoleId) => void
  /** Pulihkan skenario terkorek ke titik awal (PRD §15.1). */
  resetDemo: () => void
  /** Versi skenario: naik tiap reset, dipakai kunci ulang animasi. */
  scenarioEpoch: number
  /** Filter proyek aktif lintas halaman dashboard ('all' = semua proyek). */
  activeProjectId: string
  setActiveProjectId: (id: string) => void
  /** Status modul tour & otomasi demo §15.3 */
  isTourOpen: boolean
  setIsTourOpen: (open: boolean) => void
  currentStep: number
  setCurrentStep: (s: number) => void
  autoPlay: boolean
  setAutoPlay: (p: boolean) => void
  scenario: DemoScenarioState
  setScenario: (fn: (prev: DemoScenarioState) => DemoScenarioState) => void
  /** Peristiwa sinkronisasi live dari Field App (BroadcastChannel). */
  syncedFieldEvents: FieldSyncEvent[]
}

const DEFAULT_SCENARIO: DemoScenarioState = {
  inspStatus: 'review',
  holdPointReleased: false,
}

const DemoContext = createContext<DemoState>({
  role: DEFAULT_ROLE,
  setRole: () => {},
  resetDemo: () => {},
  scenarioEpoch: 0,
  activeProjectId: 'all',
  setActiveProjectId: () => {},
  isTourOpen: false,
  setIsTourOpen: () => {},
  currentStep: 1,
  setCurrentStep: () => {},
  autoPlay: false,
  setAutoPlay: () => {},
  scenario: DEFAULT_SCENARIO,
  setScenario: () => {},
  syncedFieldEvents: [],
})

export function useDemo() {
  return useContext(DemoContext)
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<RoleId>(initialRole)
  const [scenarioEpoch, setEpoch] = useState(0)
  const [activeProjectId, setActiveProjectId] = useState<string>('all')
  const [isTourOpen, setIsTourOpen] = useState(false)
  const [currentStep, setCurrentStepState] = useState(1)
  const [autoPlay, setAutoPlay] = useState(false)
  const [scenario, setScenario] = useState<DemoScenarioState>(DEFAULT_SCENARIO)
  const [syncedFieldEvents, setSyncedFieldEvents] = useState<FieldSyncEvent[]>([])

  useEffect(() => {
    return subscribeFieldSync((ev) => {
      if (ev.type === 'demo_reset') {
        setScenario(DEFAULT_SCENARIO)
        setSyncedFieldEvents([])
        setEpoch((e) => e + 1)
        return
      }
      if (ev.type === 'inspection_updated') {
        setScenario((prev) => ({ ...prev, inspStatus: ev.inspStatus }))
      }
      setSyncedFieldEvents((prev) => [ev, ...prev].slice(0, 10))
      setEpoch((e) => e + 1)
    })
  }, [])

  const setRole = useCallback((r: RoleId) => {
    setRoleState(r)
    try { localStorage.setItem(ROLE_KEY, r) } catch { /* abaikan */ }
  }, [])

  const setCurrentStep = useCallback((step: number) => {
    const valid = Math.max(1, Math.min(step, DEMO_STEPS.length))
    setCurrentStepState(valid)
    const stepDef = DEMO_STEPS[valid - 1]
    if (stepDef) {
      setRoleState(stepDef.role)
      try { localStorage.setItem(ROLE_KEY, stepDef.role) } catch { /* abaikan */ }
    }
    // Sinkronkan status scenario
    if (valid >= 8) {
      setScenario({ inspStatus: 'accepted', holdPointReleased: true })
    } else if (valid >= 6) {
      setScenario({ inspStatus: 'accepted', holdPointReleased: false })
    } else if (valid >= 4) {
      setScenario({ inspStatus: 'correction', holdPointReleased: false })
    } else {
      setScenario(DEFAULT_SCENARIO)
    }
    setEpoch((e) => e + 1)
  }, [])

  const resetDemo = useCallback(() => {
    setRoleState(DEFAULT_ROLE)
    try { localStorage.setItem(ROLE_KEY, DEFAULT_ROLE) } catch { /* abaikan */ }
    setCurrentStepState(1)
    setAutoPlay(false)
    setActiveProjectId('all')
    setScenario(DEFAULT_SCENARIO)
    setSyncedFieldEvents([])
    setEpoch((e) => e + 1)
  }, [])

  const value = useMemo(
    () => ({
      role,
      setRole,
      resetDemo,
      scenarioEpoch,
      activeProjectId,
      setActiveProjectId,
      isTourOpen,
      setIsTourOpen,
      currentStep,
      setCurrentStep,
      autoPlay,
      setAutoPlay,
      scenario,
      setScenario,
      syncedFieldEvents,
    }),
    [
      role,
      setRole,
      resetDemo,
      scenarioEpoch,
      activeProjectId,
      isTourOpen,
      currentStep,
      setCurrentStep,
      autoPlay,
      scenario,
      syncedFieldEvents,
    ],
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function roleLabel(r: RoleId) {
  return ROLE[r].label
}

export function personaName(r: RoleId) {
  return PERSONA[r].name
}
