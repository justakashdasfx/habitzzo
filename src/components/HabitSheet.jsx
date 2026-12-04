import { useEffect, useState } from 'react'
import { Drawer } from 'vaul'
import { Archive, ArrowCounterClockwise, ArrowDown, ArrowUp, Check, Trash, X } from '../phosphor'
import { ICONS, ICON_LABELS, HabitIcon } from '../icons'
import { COLORS, DEFAULT_COLOR } from '../colors'
import { normalizeSchedule, scheduleLabel } from '../lib/schedule'
import { orderedWeekdays } from '../lib/dates'
import Seg from './Seg'

const blank = {
  name: '',
  desc: '',
  icon: 'drop',
  color: DEFAULT_COLOR,
  type: 'check',
  target: '1',
  unit: '',
  schedule: { type: 'daily' },
}

const WEEK_OPTIONS = orderedWeekdays('mon')

export default function HabitSheet({ open, habit, onClose, onSave, onDelete, onArchive, onMove, canMoveUp, canMoveDown }) {
  const [d, setD] = useState(blank)

  useEffect(() => {
    if (open) {
      setD(habit
        ? { ...blank, ...habit, target: String(habit.target ?? 1), schedule: normalizeSchedule(habit.schedule) }
        : blank)
    }
    // Only reset when the sheet opens or switches habit, never on a background sync.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, habit?.id])

  const up = (patch) => setD((current) => ({ ...current, ...patch }))
  const schedule = d.schedule?.type === 'days' ? d.schedule : { type: 'daily' }
  const selectedDays = schedule.days || []
  const valid = d.name.trim().length > 0 && (schedule.type !== 'days' || selectedDays.length > 0)
  const archived = Boolean(habit?.archived)

  const setScheduleType = (type) => {
    up({
      schedule: type === 'days'
        ? { type: 'days', days: selectedDays.length ? selectedDays : [1, 2, 3, 4, 5] }
        : { type: 'daily' },
    })
  }

  const toggleDay = (value) => {
    const next = selectedDays.includes(value)
      ? selectedDays.filter((day) => day !== value)
      : [...selectedDays, value].sort()
    up({ schedule: { type: 'days', days: next } })
  }

  const submit = (event) => {
    event.preventDefault()
    if (valid) onSave(d)
  }

  return (
    <Drawer.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="sheet-overlay" />
        <Drawer.Content className="sheet">
          <Drawer.Handle className="sheet-handle" />
          <form className="sheet-form" onSubmit={submit}>
            <header className="sheet-head">
              <div>
                <p className="eyebrow">{habit ? 'Edit habit' : 'New habit'}</p>
                <Drawer.Title className="sheet-title">{habit ? habit.name : 'Add a habit'}</Drawer.Title>
                <Drawer.Description className="sheet-desc">
                  {habit ? 'Update how it looks and works.' : 'A small action you want to repeat each day.'}
                </Drawer.Description>
              </div>
              <Drawer.Close asChild>
                <button type="button" className="iconbtn sheet-close" aria-label="Close">
                  <X size={18} />
                </button>
              </Drawer.Close>
            </header>

            <div className="sheet-body">
              <label className="field-group">
                <span className="field-label">Name</span>
                <input
                  className="field"
                  value={d.name}
                  onChange={(e) => up({ name: e.target.value })}
                  placeholder="e.g. Drink water"
                  autoComplete="off"
                  enterKeyHint="next"
                  autoFocus
                />
              </label>

              <label className="field-group">
                <span className="field-label">Description <em>Optional</em></span>
                <input
                  className="field"
                  value={d.desc}
                  onChange={(e) => up({ desc: e.target.value })}
                  placeholder="e.g. Before noon"
                  autoComplete="off"
                  enterKeyHint="done"
                />
              </label>

              <div className="field-group">
                <span className="field-label">Type</span>
                <Seg
                  label="Habit type"
                  value={d.type}
                  onChange={(type) => up({ type })}
                  options={[['check', 'Checklist'], ['number', 'Goal'], ['log', 'Log']]}
                />
              </div>

              <div className="field-group">
                <span className="field-label">Schedule</span>
                <Seg
                  label="Habit schedule"
                  value={schedule.type}
                  onChange={setScheduleType}
                  options={[['daily', 'Daily'], ['days', 'Specific days']]}
                />
                {schedule.type === 'days' && (
                  <>
                    <div className="weekday-picker" role="group" aria-label="Days of the week">
                      {WEEK_OPTIONS.map((day) => (
                        <button
                          key={day.value}
                          type="button"
                          className="weekday-chip"
                          aria-pressed={selectedDays.includes(day.value)}
                          aria-label={day.label}
                          onClick={() => toggleDay(day.value)}
                        >
                          {day.label.slice(0, 2)}
                        </button>
                      ))}
                    </div>
                    <p className="field-hint">
                      {selectedDays.length
                        ? `${scheduleLabel(schedule)} · off days are skipped in streaks`
                        : 'Pick at least one day.'}
                    </p>
                  </>
                )}
              </div>

              {d.type === 'number' && (
                <div className="field-two">
                  <label className="field-group">
                    <span className="field-label">Target</span>
                    <input
                      className="field"
                      inputMode="decimal"
                      value={d.target}
                      onChange={(e) => up({ target: e.target.value })}
                    />
                  </label>
                  <label className="field-group">
                    <span className="field-label">Unit</span>
                    <input
                      className="field"
                      value={d.unit}
                      onChange={(e) => up({ unit: e.target.value })}
                      placeholder="glasses"
                      autoComplete="off"
                    />
                  </label>
                </div>
              )}

              {d.type === 'log' && (
                <label className="field-group">
                  <span className="field-label">Unit <em>Optional</em></span>
                  <input
                    className="field"
                    value={d.unit}
                    onChange={(e) => up({ unit: e.target.value })}
                    placeholder="hours"
                    autoComplete="off"
                  />
                </label>
              )}

              <div className="field-group">
                <span className="field-label" id="habit-icon-label">Icon</span>
                <div className="icon-grid" role="group" aria-labelledby="habit-icon-label">
                  {Object.keys(ICONS).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className="icon-option"
                      aria-pressed={d.icon === key}
                      aria-label={ICON_LABELS[key] || key}
                      onClick={() => up({ icon: key })}
                    >
                      <HabitIcon name={key} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="field-group">
                <span className="field-label">Colour</span>
                <div className="color-grid" role="group" aria-label="Habit colour">
                  {COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      className="color-option"
                      style={{ '--c': c.hex }}
                      aria-pressed={d.color === c.hex}
                      aria-label={c.name}
                      onClick={() => up({ color: c.hex })}
                    >
                      {d.color === c.hex && <Check size={17} weight="bold" aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </div>

              {habit && !archived && (
                <div className="field-group">
                  <span className="field-label">Order</span>
                  <div className="move-row">
                    <span className="setting-hint">Move this habit up or down in the daily list.</span>
                    <div className="move-actions">
                      <button type="button" className="btn sm" disabled={!canMoveUp} onClick={() => onMove(habit, -1)}>
                        <ArrowUp size={15} /> Up
                      </button>
                      <button type="button" className="btn sm" disabled={!canMoveDown} onClick={() => onMove(habit, 1)}>
                        <ArrowDown size={15} /> Down
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {habit && (
                <button type="button" className="archive-row" onClick={() => onArchive(habit)}>
                  <span className="archive-icon">
                    {archived ? <ArrowCounterClockwise size={18} /> : <Archive size={18} />}
                  </span>
                  <span className="setting-copy">
                    <span className="setting-title">{archived ? 'Restore habit' : 'Archive habit'}</span>
                    <span className="setting-hint">
                      {archived ? 'Bring it back to Home and Habits.' : 'Hide it from the daily list but keep its history.'}
                    </span>
                  </span>
                </button>
              )}
            </div>

            <div className="sheet-actions">
              {habit && (
                <button type="button" className="btn danger" onClick={() => onDelete(habit)}>
                  <Trash size={16} /> Delete
                </button>
              )}
              <button type="submit" className="btn primary" disabled={!valid}>
                {habit ? 'Save changes' : 'Create habit'}
              </button>
            </div>
          </form>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
