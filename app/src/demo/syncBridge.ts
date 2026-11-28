/**
 * Jembatan sinkronisasi lintas modul (Field App ↔ Web Dashboard) via BroadcastChannel + localStorage.
 * Memungkinkan demo live dua layar (mobile + web) saling memperbarui status skenario.
 */

export type FieldSyncEvent =
  | { type: 'inspection_updated'; inspStatus: 'review' | 'correction' | 'accepted'; title: string; at: string }
  | { type: 'finding_updated'; title: string; at: string }
  | { type: 'report_submitted'; title: string; at: string }
  | { type: 'demo_reset'; at: string }

const CHANNEL_NAME = 'siteops-demo-sync'
const STORAGE_KEY = 'csec-demo-sync-event'

export function publishFieldSync(event: FieldSyncEvent): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(event))
  } catch { /* abaikan */ }

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME)
      ch.postMessage(event)
      ch.close()
    } catch { /* abaikan */ }
  }
}

export function subscribeFieldSync(onEvent: (event: FieldSyncEvent) => void): () => void {
  let ch: BroadcastChannel | null = null
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      ch = new BroadcastChannel(CHANNEL_NAME)
      ch.onmessage = (msg) => {
        if (msg.data && typeof msg.data.type === 'string') {
          onEvent(msg.data as FieldSyncEvent)
        }
      }
    } catch { /* abaikan */ }
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue) as FieldSyncEvent
        if (parsed && typeof parsed.type === 'string') onEvent(parsed)
      } catch { /* abaikan */ }
    }
  }
  window.addEventListener('storage', onStorage)

  return () => {
    ch?.close()
    window.removeEventListener('storage', onStorage)
  }
}
