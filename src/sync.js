// Offline-first sync: the app always works from local data; this pushes + pulls in the background.
import { useStore } from './store'

let timer
export const scheduleSync = (ms = 1500) => { clearTimeout(timer); timer = setTimeout(syncNow, ms) }

export async function syncNow() {
  const s = useStore.getState()
  if (!s.syncKey) return s.setSync('off')
  if (!navigator.onLine) return s.setSync('offline')
  s.setSync('syncing')
  const revAtSend = s.rev
  try {
    const r = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-sync-key': s.syncKey },
      body: JSON.stringify(s.data()),
    })
    if (r.status === 401) return s.setSync('badkey')
    if (!r.ok) throw new Error('sync failed')
    const merged = await r.json()
    // If you changed something while the request was in flight, don't overwrite it; sync again instead.
    if (useStore.getState().rev !== revAtSend) return scheduleSync(300)
    s.replaceData(merged)
    s.setSync('synced')
  } catch {
    useStore.getState().setSync(navigator.onLine ? 'error' : 'offline')
  }
}

export function startSync() {
  useStore.subscribe((st, prev) => { if (st.rev !== prev.rev) scheduleSync() })
  addEventListener('online', syncNow)
  addEventListener('focus', syncNow)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow() })
  // Pull changes made on another device even when this tab stays open and idle.
  setInterval(() => {
    if (useStore.getState().syncKey && navigator.onLine) syncNow()
  }, 60_000)
  syncNow()
}
