// Small helpers shared by screens.
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

// Local calendar date as YYYY-MM-DD (the "day" boundary is local midnight)
export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const logId = (habitId, date) => `${habitId}_${date}`

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

// Habits that are not deleted, in the order set on the Habits tab
export const activeHabits = (habits) =>
  Object.values(habits).filter((h) => !h.deleted && !h.archived).sort((a, b) => a.order - b.order)

export const archivedHabits = (habits) =>
  Object.values(habits).filter((h) => !h.deleted && h.archived).sort((a, b) => a.order - b.order)

// Checklist: done at 1. Goal: done at target. Log: any value above zero.
export const isDone = (h, v) =>
  h.type === 'number' ? v >= h.target : h.type === 'log' ? v > 0 : v >= 1

export const greeting = (name) => {
  const hour = new Date().getHours()
  const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  return name ? `${part}, ${name}` : part
}

export const longDate = (date = new Date()) =>
  date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

// Percentage complete for today's habits (0–100)
export const completion = (habits, logs, date = today()) => {
  if (!habits.length) return 0
  const done = habits.filter((h) => isDone(h, logs[logId(h.id, date)]?.value || 0)).length
  return Math.round((done / habits.length) * 100)
}
