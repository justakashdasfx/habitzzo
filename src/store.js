// App state. Synced data lives in 4 collections + settings; every record has { id, updatedAt, deleted? }.
// theme / syncKey / sync status stay on this device only.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const COLS = ['habits', 'logs', 'measures', 'moods']
const emptySettings = { name: '', weightUnit: 'kg', lengthUnit: 'cm', weekStart: 'mon', updatedAt: 0 }

export const useStore = create(
  persist(
    (set, get) => ({
      habits: {}, logs: {}, measures: {}, moods: {}, settings: emptySettings,
      theme: 'system', syncKey: '', sync: 'off',
      rev: 0, // bumps on every local change; sync watches it

      data: () => { const s = get(); return { habits: s.habits, logs: s.logs, measures: s.measures, moods: s.moods, settings: s.settings } },

      // Used by sync: replaces data with the server's merged result (does NOT bump rev)
      replaceData: (d) => set({ habits: {}, logs: {}, measures: {}, moods: {}, settings: emptySettings, ...d }),

      // Generic record helpers for later parts (habits, logs, measurements, mood)
      put: (col, id, rec) => set((s) => ({ [col]: { ...s[col], [id]: { ...s[col][id], ...rec, id, updatedAt: Date.now() } }, rev: s.rev + 1 })),
      remove: (col, id) => get().put(col, id, { deleted: true }),

      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p, updatedAt: Date.now() }, rev: s.rev + 1 })),

      // Merge a backup file into current data; backup records win on conflicts
      importData: (d) => set((s) => {
        const t = Date.now(), o = {}
        for (const c of COLS) {
          o[c] = { ...s[c] }
          for (const [id, r] of Object.entries(d[c] || {})) o[c][id] = { ...r, updatedAt: t }
        }
        return { ...o, settings: { ...s.settings, ...(d.settings || {}), updatedAt: t }, rev: s.rev + 1 }
      }),

      setTheme: (theme) => set({ theme }),
      setSyncKey: (syncKey) => set({ syncKey }),
      setSync: (sync) => set({ sync }),
    }),
    {
      name: 'ht-state',
      partialize: (s) => ({ habits: s.habits, logs: s.logs, measures: s.measures, moods: s.moods, settings: s.settings, theme: s.theme, syncKey: s.syncKey, rev: s.rev }),
    }
  )
)
