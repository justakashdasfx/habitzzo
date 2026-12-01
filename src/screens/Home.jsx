import { useEffect, useRef, useState } from 'react'
import NumberFlow from '@number-flow/react'
import { Bed, CaretLeft, CaretRight, Check, Eye, EyeSlash, ListChecks, Plus } from '../phosphor'
import { useStore } from '../store'
import { today, logId, activeHabits, isDone, greeting, longDate } from '../lib'
import { addDays, parseDate, shortDate } from '../lib/dates'
import { scheduledHabits } from '../lib/schedule'
import { HabitTile } from '../icons'
import NumberStepper from '../components/NumberStepper'
import SettingsButton from '../components/SettingsButton'
import '../styles/habits.css'

export default function Home() {
  const habitsMap = useStore((s) => s.habits)
  const logs = useStore((s) => s.logs)
  const name = useStore((s) => s.settings.name)
  const put = useStore((s) => s.put)
  const liveDay = useRef(today())
  const [day, setDay] = useState(today)
  const [showDesc, setShowDesc] = useState(() => {
    try { return localStorage.getItem('ht-desc') !== '0' } catch { return true }
  })

  // Roll over to the new day while the app is open, but never move a backlog
  // date the user has navigated to.
  useEffect(() => {
    const syncDay = () => {
      const now = today()
      setDay((current) => (current === liveDay.current ? now : current))
      liveDay.current = now
    }
    const timer = setInterval(syncDay, 60_000)
    document.addEventListener('visibilitychange', syncDay)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', syncDay)
    }
  }, [])

  const allHabits = activeHabits(habitsMap)
  const habits = scheduledHabits(allHabits, day)
  const unscheduled = allHabits.length - habits.length
  const valueOf = (habit) => logs[logId(habit.id, day)]?.value || 0
  const checked = (habit) => isDone(habit, valueOf(habit))
  const setValue = (habit, value) =>
    put('logs', logId(habit.id, day), { habitId: habit.id, date: day, value: Math.max(0, value) })

  const done = habits.filter(checked).length
  const left = habits.length - done
  const pct = habits.length ? Math.round((done / habits.length) * 100) : 0
  const hasDesc = habits.some((habit) => habit.desc)
  const isToday = day === today()

  const toggleDesc = () => {
    const next = !showDesc
    setShowDesc(next)
    try { localStorage.setItem('ht-desc', next ? '1' : '0') } catch {}
  }

  return (
    <>
      <header className="page-head">
        <div>
          <div className="date-line">
            <button className="date-step" aria-label="Previous day" onClick={() => setDay(addDays(day, -1))}>
              <CaretLeft size={16} />
            </button>
            <label className="date-pick">
              <span className="date-full">{isToday ? longDate(parseDate(day)) : shortDate(day)}</span>
              <span className="date-short">{shortDate(day)}</span>
              <input
                type="date"
                value={day}
                max={today()}
                aria-label="Choose a day to log"
                onChange={(event) => { if (event.target.value) setDay(event.target.value) }}
              />
            </label>
            <button
              className="date-step"
              aria-label="Next day"
              disabled={isToday}
              onClick={() => { if (!isToday) setDay(addDays(day, 1)) }}
            >
              <CaretRight size={16} />
            </button>
            {!isToday && <button className="date-today" onClick={() => setDay(today())}>Today</button>}
          </div>
          <h1>{greeting(name)}</h1>
        </div>
        <div className="head-actions">
          {hasDesc && (
            <button
              className="iconbtn plain"
              aria-pressed={showDesc}
              aria-label={showDesc ? 'Hide descriptions' : 'Show descriptions'}
              onClick={toggleDesc}
            >
              {showDesc ? <Eye size={20} /> : <EyeSlash size={20} />}
            </button>
          )}
          <SettingsButton />
        </div>
      </header>

      {allHabits.length === 0 ? (
        <section className="card empty">
          <span className="empty-icon"><ListChecks size={22} /></span>
          <h2>No habits yet</h2>
          <p>Start with one small thing you want to do every day.</p>
          <a className="btn primary" href="#habits"><Plus size={16} weight="bold" /> Add your first habit</a>
        </section>
      ) : (
        <>
          {habits.length === 0 ? (
            <section className="card empty">
              <span className="empty-icon"><Bed size={22} /></span>
              <h2>Rest day</h2>
              <p>{isToday ? 'Nothing is scheduled for today.' : 'Nothing was scheduled for this day.'}</p>
              {unscheduled > 0 && <p>{unscheduled} {unscheduled === 1 ? 'habit is' : 'habits are'} scheduled for other days.</p>}
              <a className="btn" href="#habits">Edit schedules</a>
            </section>
          ) : (
            <>
          <section
            className={'summary card' + (left === 0 ? ' is-complete' : '')}
            aria-label={isToday ? 'Today’s progress' : `Progress for ${longDate(parseDate(day))}`}
          >
            <div className="summary-main">
              <div className="summary-copy">
                <p className="eyebrow">{isToday ? 'Today' : 'Backlog'}</p>
                {left === 0 ? (
                  <p className="summary-value">All set {isToday ? 'for today' : 'for that day'}</p>
                ) : (
                  <p className="summary-value">
                    <NumberFlow value={left} /> {left === 1 ? 'habit' : 'habits'} {isToday ? 'left' : 'not done'}
                  </p>
                )}
              </div>
              <div className="progress-ring" style={{ '--p': pct }} aria-hidden="true">
                <span>{done}/{habits.length}</span>
              </div>
            </div>
            <div className="summary-track" aria-hidden="true"><span style={{ transform: `scaleX(${pct / 100})` }} /></div>
          </section>

          <div className="section-head">
            <h2>{isToday ? 'Today’s habits' : 'Habits for this day'}</h2>
            <span className="count">{done} of {habits.length}</span>
          </div>

          <div className="card habit-list">
            {habits.map((habit) => {
              const value = valueOf(habit)
              const doneHabit = isDone(habit, value)
              const body = (
                <>
                  <HabitTile icon={habit.icon} color={habit.color} />
                  <span className="habit-copy">
                    <span className="habit-text">
                      <span className="habit-name">{habit.name}</span>
                      {showDesc && habit.desc && <span className="habit-desc">{habit.desc}</span>}
                    </span>
                    {habit.type === 'number' && (
                      <NumberStepper habit={habit} value={value} onChange={(next) => setValue(habit, next)} />
                    )}
                  </span>
                  <span
                    className={'check' + (doneHabit ? ' on' : '')}
                    aria-hidden={habit.type === 'check' ? 'true' : undefined}
                    role={habit.type === 'number' ? 'img' : undefined}
                    aria-label={habit.type === 'number' ? (doneHabit ? 'Done' : 'Not done') : undefined}
                  >
                    {doneHabit && <Check size={15} weight="bold" />}
                  </span>
                </>
              )

              return habit.type === 'number' ? (
                <div className={'habit-row number' + (doneHabit ? ' is-done' : '')} key={habit.id}>
                  <div className="habit-main static">{body}</div>
                </div>
              ) : (
                <div className={'habit-row' + (doneHabit ? ' is-done' : '')} key={habit.id}>
                  <button
                    className="habit-main"
                    role="checkbox"
                    aria-checked={doneHabit}
                    onClick={() => setValue(habit, doneHabit ? 0 : 1)}
                  >
                    {body}
                  </button>
                </div>
              )
            })}
          </div>
            </>
          )}
        </>
      )}
    </>
  )
}
