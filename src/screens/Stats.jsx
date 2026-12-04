import { useState } from 'react'
import NumberFlow from '@number-flow/react'
import { ChartLineUp, Plus } from '../phosphor'
import { useStore } from '../store'
import { activeHabits, isDone, logId, today } from '../lib'
import { shortDate } from '../lib/dates'
import {
  completionRate,
  habitStreaks,
  heatmapData,
  overallStreaks,
  weekdayStats,
  weeklyValues,
} from '../lib/stats'
import { formatValue } from '../lib/units'
import { isScheduled } from '../lib/schedule'
import { HabitTile } from '../icons'
import SettingsButton from '../components/SettingsButton'
import '../styles/stats.css'

function StatCard({ label, value, unit, hint }) {
  return (
    <div className="stat-card card">
      <p className="stat-label">{label}</p>
      <p className="stat-value">
        <NumberFlow value={value} />
        <span>{unit}</span>
      </p>
      <p className="stat-hint">{hint}</p>
    </div>
  )
}

function Heatmap({ days, selectedHabit, picked, weekdayLabels }) {
  const level = (day) => {
    if (day.future || day.possible === 0) return 'future'
    if (selectedHabit) return day.done ? 4 : 0
    const ratio = day.done / day.possible
    if (!ratio) return 0
    if (ratio <= 0.25) return 1
    if (ratio <= 0.5) return 2
    if (ratio <= 0.75) return 3
    return 4
  }

  return (
    <div className="heatmap-wrap">
      <div className="heatmap-days" aria-hidden="true">
        {weekdayLabels.map((label, index) => (
          <span key={index}>{label}</span>
        ))}
      </div>
      <div
        className="heatmap-grid"
        role="img"
        aria-label={`${picked} consistency for the last ${days.length / 7} weeks`}
      >
        {days.map((day) => (
          <span
            key={day.date}
            className={`heat-cell level-${level(day)}`}
            title={day.future ? '' : `${shortDate(day.date)} · ${day.done} of ${day.possible} done`}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  )
}

function NumericHabitCard({ habit, logs, end }) {
  const values = weeklyValues(habit, logs, 7, end)
  const max = Math.max(habit.target || 1, ...values.map((v) => v.value))
  return (
    <div className="num-card card card-pad">
      <div className="num-head">
        <div className="num-title">
          <HabitTile icon={habit.icon} color={habit.color} size={32} />
          <div>
            <h3>{habit.name}</h3>
            <p className="setting-hint">
              {habit.type === 'number'
                ? `${habit.target}${habit.unit ? ` ${habit.unit}` : ''} target`
                : habit.unit ? `${habit.unit} logged` : 'Logged value'}
            </p>
          </div>
        </div>
        <span className="num-total mono">{formatValue(values.reduce((sum, v) => sum + v.value, 0))}</span>
      </div>
      <div className="num-week" role="img" aria-label={`${habit.name}, last 7 days`}>
        {values.map((entry) => (
          <div className="num-day" key={entry.date}>
            <div className="num-track">
              <span style={{ transform: `scaleY(${Math.min(1, entry.value / max)})` }} />
            </div>
            <span className="num-day-label">
              {new Date(entry.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'narrow' })}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Stats() {
  const habitsMap = useStore((s) => s.habits)
  const logs = useStore((s) => s.logs)
  const settings = useStore((s) => s.settings)
  const habits = activeHabits(habitsMap)
  const weekStart = settings.weekStart || 'mon'
  const end = today()
  const [picked, setPicked] = useState('all')

  if (!habits.length) {
    return (
      <>
        <header className="page-head">
          <div>
            <h1>Stats</h1>
            <p className="page-sub">The shape of your consistency.</p>
          </div>
          <SettingsButton />
        </header>
        <section className="card empty">
          <span className="empty-icon"><ChartLineUp size={22} /></span>
          <h2>No stats yet</h2>
          <p>Add a habit and check it off for a few days. Your streaks and heatmap will appear here.</p>
          <a className="btn primary" href="#habits"><Plus size={16} weight="bold" /> Add a habit</a>
        </section>
      </>
    )
  }

  const streaks = overallStreaks(habits, logs, end)
  const pct7 = completionRate(habits, logs, 7, end)
  const pct30 = completionRate(habits, logs, 30, end)
  const selectedHabit = habits.find((habit) => habit.id === picked)
  const heat = heatmapData(habits, logs, 12, weekStart, end)
  const heatDays = selectedHabit
    ? heat.map((day) => {
        const scheduled = !day.future && isScheduled(selectedHabit, day.date)
        return {
          ...day,
          done: scheduled && isDone(selectedHabit, logs[logId(selectedHabit.id, day.date)]?.value || 0) ? 1 : 0,
          possible: scheduled ? 1 : 0,
        }
      })
    : heat
  const weekdays = weekdayStats(habits, logs, 30, weekStart, end)
  const weekdayLabels = weekdays.map((day) => day.label[0])
  const numericHabits = habits.filter((habit) => habit.type === 'number' || habit.type === 'log')

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Stats</h1>
          <p className="page-sub">The shape of your consistency.</p>
        </div>
        <SettingsButton />
      </header>

      <div className="stat-grid">
        <StatCard label="Current streak" value={streaks.current} unit="days" hint="All habits done" />
        <StatCard label="Best streak" value={streaks.best} unit="days" hint="Your longest run" />
        <StatCard label="7-day" value={pct7} unit="%" hint="Completion" />
        <StatCard label="30-day" value={pct30} unit="%" hint="Completion" />
      </div>

      <div className="section-head">
        <h2>Consistency</h2>
        <span className="count">Last 12 weeks</span>
      </div>
      <div className="card heatmap-card">
        <div className="chips" aria-label="Choose a habit">
          <button className="chip" aria-pressed={picked === 'all'} onClick={() => setPicked('all')}>All habits</button>
          {habits.map((habit) => (
            <button
              key={habit.id}
              className="chip"
              aria-pressed={picked === habit.id}
              onClick={() => setPicked(habit.id)}
            >
              {habit.name}
            </button>
          ))}
        </div>
        <Heatmap
          days={heatDays}
          selectedHabit={selectedHabit}
          picked={selectedHabit ? selectedHabit.name : 'All habits'}
          weekdayLabels={weekdayLabels}
        />
        <div className="heatmap-foot">
          <span>{shortDate(heatDays[0].date)} – {shortDate(today())}</span>
          <span className="heat-legend" aria-hidden="true">
            Less
            <i className="level-0" /><i className="level-1" /><i className="level-2" /><i className="level-3" /><i className="level-4" />
            More
          </span>
        </div>
      </div>

      <div className="section-head">
        <h2>Best weekday</h2>
        <span className="count">Last 30 days</span>
      </div>
      <div className="card card-pad weekday-card">
        {weekdays.map((day) => (
          <div className="weekday-row" key={day.label}>
            <span className="weekday-label">{day.label}</span>
            <span className="weekday-track"><i style={{ transform: `scaleX(${day.pct / 100})` }} /></span>
            <span className="weekday-pct mono">{day.possible ? `${day.pct}%` : '—'}</span>
          </div>
        ))}
      </div>

      {numericHabits.length > 0 && (
        <>
          <div className="section-head">
            <h2>Weekly values</h2>
            <span className="count">Last 7 days</span>
          </div>
          <div className="num-list">
            {numericHabits.map((habit) => (
              <NumericHabitCard key={habit.id} habit={habit} logs={logs} end={end} />
            ))}
          </div>
        </>
      )}

      <div className="section-head">
        <h2>Habit streaks</h2>
        <span className="count">Current · Best</span>
      </div>
      <div className="card streak-list">
        {habits.map((habit) => {
          const streak = habitStreaks(habit, logs, end)
          return (
            <div className="streak-row" key={habit.id}>
              <HabitTile icon={habit.icon} color={habit.color} size={32} />
              <span className="streak-name">{habit.name}</span>
              <span className="streak-value mono"><b>{streak.current}</b> · {streak.best}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}
