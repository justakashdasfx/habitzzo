import { orderedWeekdays, weekdayIndex } from './dates'

export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Existing habits stored schedule as the string 'daily'. New habits use an
// object with a type, so old data keeps working without a migration.
export const normalizeSchedule = (schedule) => {
  if (schedule && typeof schedule === 'object' && schedule.type === 'days') {
    const days = Array.isArray(schedule.days) ? [...new Set(schedule.days)].filter((day) => day >= 0 && day <= 6) : []
    if (days.length) return { type: 'days', days: days.sort() }
  }
  return { type: 'daily' }
}

export const isScheduled = (habit, date) => {
  const schedule = normalizeSchedule(habit.schedule)
  return schedule.type === 'daily' || schedule.days.includes(weekdayIndex(date))
}

export const scheduleShort = (schedule) => {
  const value = normalizeSchedule(schedule)
  if (value.type === 'daily' || value.days.length === 7) return 'Daily'
  const days = value.days
  if (days.length === 5 && [1, 2, 3, 4, 5].every((day) => days.includes(day))) return 'Weekdays'
  if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Weekends'
  return orderedWeekdays('mon')
    .filter((day) => days.includes(day.value))
    .map((day) => day.label[0])
    .join('')
}

export const scheduleLabel = (schedule) => {
  const value = normalizeSchedule(schedule)
  if (value.type === 'daily' || value.days.length === 7) return 'Every day'
  if (value.days.length === 5 && [1, 2, 3, 4, 5].every((day) => value.days.includes(day))) return 'Weekdays'
  if (value.days.length === 2 && value.days.includes(0) && value.days.includes(6)) return 'Weekends'
  return orderedWeekdays('mon')
    .filter((day) => value.days.includes(day.value))
    .map((day) => WEEKDAY_SHORT[day.value])
    .join(', ')
}

export const scheduledHabits = (habits, date) => habits.filter((habit) => isScheduled(habit, date))
