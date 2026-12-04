import { uid } from '../lib'
import { normalizeSchedule } from './schedule'

export const habitFields = (d) => {
  const target = parseFloat(String(d.target).replace(',', '.'))
  return {
    name: d.name.trim(),
    desc: d.desc.trim(),
    icon: d.icon,
    color: d.color,
    type: d.type,
    target: d.type === 'number' && target > 0 ? target : 1,
    unit: d.type === 'number' || d.type === 'log' ? d.unit.trim() : '',
    schedule: normalizeSchedule(d.schedule),
  }
}

export const createHabit = (d, habitsMap, put) => {
  const all = Object.values(habitsMap).filter((habit) => !habit.deleted)
  const maxOrder = Math.max(-1, ...all.map((habit) => habit.order ?? 0))
  put('habits', uid(), {
    ...habitFields(d),
    archived: false,
    deleted: false,
    order: maxOrder + 1,
    createdAt: Date.now(),
  })
}
