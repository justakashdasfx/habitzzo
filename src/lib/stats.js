import { addDays, dateKey, lastDays, orderedWeekdays, startOfWeek, weekdayIndex } from './dates'
import { isDone, logId } from '../lib'
import { isScheduled } from './schedule'

const doneSet = (habit, logs) => {
  const set = new Set()
  for (const log of Object.values(logs)) {
    if (log.habitId === habit.id && isDone(habit, log.value)) set.add(log.date)
  }
  return set
}

const previousScheduled = (habit, date) => {
  let cursor = addDays(date, -1)
  let guard = 0
  while (!isScheduled(habit, cursor) && guard < 3650) {
    cursor = addDays(cursor, -1)
    guard += 1
  }
  return cursor
}

export const habitStreaks = (habit, logs, end) => {
  const set = doneSet(habit, logs)
  const dates = [...set].sort()
  let best = 0
  let run = 0

  if (dates.length) {
    const start = dates[0]
    let day = start
    let guard = 0
    while (day <= end && guard < 3650) {
      if (isScheduled(habit, day)) {
        run = set.has(day) ? run + 1 : 0
        best = Math.max(best, run)
      }
      day = addDays(day, 1)
      guard += 1
    }
  }

  let cursor = end
  let guard = 0
  while (!isScheduled(habit, cursor) && guard < 3650) {
    cursor = addDays(cursor, -1)
    guard += 1
  }
  if (cursor === end && !set.has(end)) cursor = previousScheduled(habit, end)

  let current = 0
  if (set.has(cursor)) {
    let day = cursor
    guard = 0
    while (guard < 3650) {
      if (isScheduled(habit, day)) {
        if (!set.has(day)) break
        current += 1
      }
      day = addDays(day, -1)
      guard += 1
    }
  }

  return { current, best }
}

export const dueOn = (habits, date) => habits.filter((habit) => isScheduled(habit, date))

export const allDoneOn = (habits, logs, date) => {
  const due = dueOn(habits, date)
  return due.length > 0 && due.every((habit) => isDone(habit, logs[logId(habit.id, date)]?.value || 0))
}

const previousScheduledDay = (habits, date) => {
  let cursor = addDays(date, -1)
  let guard = 0
  while (!dueOn(habits, cursor).length && guard < 3650) {
    cursor = addDays(cursor, -1)
    guard += 1
  }
  return cursor
}

const countAllDoneBack = (habits, logs, start) => {
  let count = 0
  let day = start
  let guard = 0
  while (guard < 3650) {
    if (dueOn(habits, day).length) {
      if (!allDoneOn(habits, logs, day)) break
      count += 1
    }
    day = addDays(day, -1)
    guard += 1
  }
  return count
}

export const overallStreaks = (habits, logs, end) => {
  if (!habits.length) return { current: 0, best: 0 }

  let cursor = end
  let guard = 0
  while (!dueOn(habits, cursor).length && guard < 3650) {
    cursor = addDays(cursor, -1)
    guard += 1
  }
  if (cursor === end && !allDoneOn(habits, logs, end)) cursor = previousScheduledDay(habits, end)
  const current = allDoneOn(habits, logs, cursor) ? countAllDoneBack(habits, logs, cursor) : 0

  const created = habits
    .map((habit) => (habit.createdAt ? dateKey(new Date(habit.createdAt)) : null))
    .filter(Boolean)
    .sort()
    .pop()
  const floor = addDays(end, -730)
  const start = created && created > floor && created < end ? created : floor

  let best = 0
  let run = 0
  for (let day = start; day <= end; day = addDays(day, 1)) {
    if (!dueOn(habits, day).length) continue
    run = allDoneOn(habits, logs, day) ? run + 1 : 0
    best = Math.max(best, run)
  }
  return { current, best }
}

export const completionRate = (habits, logs, days, end) => {
  let done = 0
  let possible = 0
  for (const date of lastDays(days, end)) {
    for (const habit of habits) {
      if (!isScheduled(habit, date)) continue
      const created = habit.createdAt ? dateKey(new Date(habit.createdAt)) : null
      if (created && date < created) continue
      possible += 1
      if (isDone(habit, logs[logId(habit.id, date)]?.value || 0)) done += 1
    }
  }
  return possible ? Math.round((done / possible) * 100) : 0
}

export const weekdayStats = (habits, logs, days, weekStart, end) => {
  const totals = {}
  for (const date of lastDays(days, end)) {
    const index = weekdayIndex(date)
    if (!totals[index]) totals[index] = { done: 0, possible: 0 }
    for (const habit of habits) {
      if (!isScheduled(habit, date)) continue
      totals[index].possible += 1
      if (isDone(habit, logs[logId(habit.id, date)]?.value || 0)) totals[index].done += 1
    }
  }
  return orderedWeekdays(weekStart).map(({ value, label }) => {
    const entry = totals[value] || { done: 0, possible: 0 }
    return {
      ...entry,
      label,
      pct: entry.possible ? Math.round((entry.done / entry.possible) * 100) : 0,
    }
  })
}

export const heatmapData = (habits, logs, weeks, weekStart, end) => {
  const start = addDays(startOfWeek(end, weekStart), -(weeks - 1) * 7)
  const days = []
  for (let index = 0; index < weeks * 7; index += 1) {
    const date = addDays(start, index)
    const future = date > end
    const due = dueOn(habits, date)
    let done = 0
    let possible = 0
    for (const habit of due) {
      const created = habit.createdAt ? dateKey(new Date(habit.createdAt)) : null
      if (created && date < created) continue
      possible += 1
      if (isDone(habit, logs[logId(habit.id, date)]?.value || 0)) done += 1
    }
    days.push({ date, done, possible, future })
  }
  return days
}

export const weeklyValues = (habit, logs, days, end) =>
  lastDays(days, end).map((date) => ({
    date,
    value: logs[logId(habit.id, date)]?.value || 0,
  }))
