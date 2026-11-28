import type {
  ActivityEntry,
  DailyReport,
  Inspection,
} from '@/demo/data'
import type { FindingStatusId, InspectionStatusId } from '@/components/status'

export interface UnifiedSyncNotice {
  id: string
  title: string
  at: string
  source: 'field' | 'web'
}

export interface UnifiedLiveOverlay {
  inspectionStatusByRef: Record<string, InspectionStatusId>
  findingStatusByRef: Record<string, FindingStatusId>
  releasedHoldPointIds: string[]
  addedInspections: Inspection[]
  addedReports: DailyReport[]
  addedActivities: ActivityEntry[]
  notices: UnifiedSyncNotice[]
}

const STORAGE_KEY = 'csec-unified-live-v1'
const CHANNEL_NAME = 'siteops-unified-sync'

export const EMPTY_OVERLAY: UnifiedLiveOverlay = {
  inspectionStatusByRef: {},
  findingStatusByRef: {},
  releasedHoldPointIds: [],
  addedInspections: [],
  addedReports: [],
  addedActivities: [],
  notices: [],
}

export function loadUnifiedOverlay(): UnifiedLiveOverlay {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_OVERLAY
    const parsed = JSON.parse(raw) as Partial<UnifiedLiveOverlay>
    return {
      inspectionStatusByRef: parsed.inspectionStatusByRef ?? {},
      findingStatusByRef: parsed.findingStatusByRef ?? {},
      releasedHoldPointIds: parsed.releasedHoldPointIds ?? [],
      addedInspections: parsed.addedInspections ?? [],
      addedReports: parsed.addedReports ?? [],
      addedActivities: parsed.addedActivities ?? [],
      notices: parsed.notices ?? [],
    }
  } catch {
    return EMPTY_OVERLAY
  }
}

function broadcastOverlay(overlay: UnifiedLiveOverlay): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overlay))
  } catch { /* abaikan */ }

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME)
      ch.postMessage({ type: 'overlay_updated', overlay })
      ch.close()
    } catch { /* abaikan */ }
  }
}

export function mutateUnifiedOverlay(
  updater: (prev: UnifiedLiveOverlay) => UnifiedLiveOverlay,
): UnifiedLiveOverlay {
  const next = updater(loadUnifiedOverlay())
  broadcastOverlay(next)
  return next
}

export function resetUnifiedOverlay(): UnifiedLiveOverlay {
  broadcastOverlay(EMPTY_OVERLAY)
  return EMPTY_OVERLAY
}

export function subscribeUnifiedOverlay(
  onUpdate: (overlay: UnifiedLiveOverlay) => void,
): () => void {
  let ch: BroadcastChannel | null = null
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      ch = new BroadcastChannel(CHANNEL_NAME)
      ch.onmessage = (msg) => {
        if (msg.data?.type === 'overlay_updated' && msg.data.overlay) {
          onUpdate(msg.data.overlay as UnifiedLiveOverlay)
        }
      }
    } catch { /* abaikan */ }
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      onUpdate(loadUnifiedOverlay())
    }
  }
  window.addEventListener('storage', onStorage)

  return () => {
    ch?.close()
    window.removeEventListener('storage', onStorage)
  }
}
