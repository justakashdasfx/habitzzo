import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { today } from './lib'

const WORK = 25 * 60
const REST = 5 * 60

export const useTimer = create(
  persist(
    (set, get) => ({
      mode: 'work',
      duration: WORK,
      remaining: WORK,
      running: false,
      endAt: null,
      sessions: [],
      sessionDate: today(),

      setMode: (mode, duration) => set({
        mode,
        duration,
        remaining: duration,
        running: false,
        endAt: null,
      }),

      toggle: () => {
        const state = get()
        if (state.running) {
          const remaining = Math.max(0, Math.round((state.endAt - Date.now()) / 1000))
          set({ running: false, endAt: null, remaining })
        } else {
          const remaining = state.remaining > 0 ? state.remaining : state.duration
          set({
            running: true,
            remaining,
            endAt: Date.now() + remaining * 1000,
          })
        }
      },

      end: () => set({
        running: false,
        endAt: null,
        remaining: get().duration,
      }),

      resetDay: () => {
        const date = today()
        if (get().sessionDate !== date) set({ sessionDate: date, sessions: [] })
      },

      tick: () => {
        const state = get()
        if (!state.running || !state.endAt) return
        const remaining = Math.max(0, Math.ceil((state.endAt - Date.now()) / 1000))
        if (remaining <= 0) {
          const date = today()
          const sessions = state.sessionDate === date ? state.sessions : []
          set({
            remaining: 0,
            running: false,
            endAt: null,
            sessionDate: date,
            sessions: state.mode === 'work' ? [...sessions, Date.now()] : sessions,
          })
        } else if (remaining !== state.remaining) {
          set({ remaining })
        }
      },
    }),
    {
      name: 'ht-timer',
      partialize: (s) => ({
        mode: s.mode,
        duration: s.duration,
        remaining: s.remaining,
        running: s.running,
        endAt: s.endAt,
        sessions: s.sessions,
        sessionDate: s.sessionDate,
      }),
    },
  ),
)
