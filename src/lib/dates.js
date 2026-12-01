import { today } from '../lib'

export const parseDate = (key) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const addDays = (key, amount) => {
  const date = parseDate(key)
  return dateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount))
}

const WEEK_START_INDEX = { sun: 0, mon: 1, sat: 6 }

export const startOfWeek = (key, weekStart = 'mon') => {
  const date = parseDate(key)
  const target = WEEK_START_INDEX[weekStart] ?? 1
  const diff = (date.getDay() - target + 7) % 7
  return addDays(key, -diff)
}

export const shortDate = (key) =>
  parseDate(key).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

export const weekdayIndex = (key) => parseDate(key).getDay()

export const lastDays = (days, end = today()) =>
  Array.from({ length: days }, (_, index) => addDays(end, index - days + 1))

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const orderedWeekdays = (weekStart = 'mon') => {
  const start = WEEK_START_INDEX[weekStart] ?? 1
  return Array.from({ length: 7 }, (_, index) => {
    const value = (start + index) % 7
    return { value, label: WEEKDAYS[value] }
  })
}
