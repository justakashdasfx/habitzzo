import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { ArrowCounterClockwise, Pause, Play, Plus } from '../phosphor'
import { useTimer } from '../timerStore'
import SettingsButton from '../components/SettingsButton'
import CustomTimerSheet from '../components/CustomTimerSheet'
import '../styles/timer.css'

const SESSION_COLORS = ['#E3A008', '#D8A514', '#C9A71F', '#B3AF2C', '#93B63B', '#6DBE50', '#3FC46A', '#12A150']
const PRESETS = {
  work: [25, 50, 90],
  rest: [5, 10, 30],
}
const MODE_LABEL = { work: 'Focus', rest: 'Rest' }

const formatTime = (seconds) => {
  const safe = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(safe / 60)
  const rest = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

const formatDuration = (seconds) => {
  const total = Math.max(1, Math.round(seconds / 60))
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (hours && minutes) return `${hours}h ${minutes}m`
  if (hours) return `${hours}h`
  return `${minutes} min`
}

export default function Timer() {
  const mode = useTimer((state) => state.mode)
  const duration = useTimer((state) => state.duration)
  const remaining = useTimer((state) => state.remaining)
  const running = useTimer((state) => state.running)
  const sessions = useTimer((state) => state.sessions)
  const setMode = useTimer((state) => state.setMode)
  const toggle = useTimer((state) => state.toggle)
  const end = useTimer((state) => state.end)

  const [holding, setHolding] = useState(false)
  const [customOpen, setCustomOpen] = useState({ open: false, mode: 'work' })
  const [customMinutes, setCustomMinutes] = useState({ work: 25, rest: 5 })
  const holdDelay = useRef(null)
  const holdEnd = useRef(null)
  const holdAttempted = useRef(false)
  const holdTriggered = useRef(false)
  const wasRunning = useRef(running)

  useEffect(() => {
    useTimer.getState().resetDay()
    return () => {
      clearTimeout(holdDelay.current)
      clearTimeout(holdEnd.current)
    }
  }, [])

  useEffect(() => {
    if (wasRunning.current && !running && remaining === 0) {
      toast(mode === 'work' ? 'Focus session complete' : 'Rest complete')
    }
    wasRunning.current = running
  }, [running, remaining, mode])

  const beginHold = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    holdTriggered.current = false
    holdAttempted.current = false
    clearTimeout(holdDelay.current)
    clearTimeout(holdEnd.current)

    // Do nothing for the first second, so a simple press/tap still toggles.
    holdDelay.current = setTimeout(() => {
      holdAttempted.current = true
      setHolding(true)

      // The visible hold ring fills for two seconds; total hold is three.
      holdEnd.current = setTimeout(() => {
        holdTriggered.current = true
        setHolding(false)
        end()
        toast('Session ended')
        navigator.vibrate?.(20)
      }, 2000)
    }, 1000)
  }

  const stopHold = () => {
    clearTimeout(holdDelay.current)
    clearTimeout(holdEnd.current)
    setHolding(false)
  }

  const handleClick = () => {
    if (holdTriggered.current || holdAttempted.current) {
      holdTriggered.current = false
      holdAttempted.current = false
      return
    }
    toggle()
  }

  const openCustom = (group) => setCustomOpen({ open: true, mode: group })

  const applyCustom = (minutes) => {
    setCustomMinutes((current) => ({ ...current, [customOpen.mode]: minutes }))
    setMode(customOpen.mode, minutes * 60)
    setCustomOpen((current) => ({ ...current, open: false }))
  }

  const pct = duration > 0 ? Math.min(100, Math.max(0, ((duration - remaining) / duration) * 100)) : 0
  const complete = remaining === 0 && !running
  const count = sessions.length
  const color = mode === 'rest' ? 'var(--success)' : 'var(--select)'

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Timer</h1>
          <p className="page-sub timer-subtitle"><span className={`mode-dot ${mode}`} aria-hidden="true" />{MODE_LABEL[mode]} · {formatDuration(duration)}</p>
        </div>
        <SettingsButton />
      </header>

      <section className="session-card card" aria-label="Sessions today">
        <div className="session-head">
          <span className="eyebrow">Today</span>
          <span className="session-count">
            {count > 8 ? `${count} sessions` : `${count} of 8 sessions`}
          </span>
        </div>
        <div className="session-bar" role="img" aria-label={`${count} sessions completed today`}>
          {SESSION_COLORS.map((segment, index) => (
            <span
              key={SESSION_COLORS[index]}
              className={'session-seg' + (index < count ? ' is-on' : '')}
              style={{ '--seg': SESSION_COLORS[index] }}
            />
          ))}
        </div>
      </section>

      <div className={`timer-wrap ${mode}${running ? ' is-running' : ''}`}>
        <button
          type="button"
          className={'timer-dial' + (holding ? ' is-holding' : '')}
          style={{ '--timer-color': color }}
          aria-label={`${MODE_LABEL[mode]} timer, ${formatTime(remaining)}. Tap to ${running ? 'pause' : 'start'}. Hold to end.`}
          onClick={handleClick}
          onPointerDown={beginHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              end()
            }
          }}
        >
          <svg className="timer-ring" viewBox="0 0 100 100" aria-hidden="true">
            <circle className="timer-track" cx="50" cy="50" r="46" />
            <circle
              className="timer-progress"
              cx="50"
              cy="50"
              r="46"
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={100 - pct}
            />
            <circle
              className="timer-hold-ring"
              cx="50"
              cy="50"
              r="41"
              pathLength="100"
            />
          </svg>
          <span className="timer-inner">
            <span className="timer-time">{formatTime(remaining)}</span>
          </span>
        </button>
      </div>

      <div className="timer-status">
        <button
          type="button"
          className={`timer-toggle ${mode}`}
          aria-label={complete ? 'Restart timer' : running ? 'Pause timer' : 'Start timer'}
          onClick={toggle}
        >
          {complete ? <ArrowCounterClockwise size={22} weight="bold" /> : running ? <Pause size={22} weight="fill" /> : <Play size={22} weight="fill" />}
        </button>
      </div>

      <section className="presets card">
        {['work', 'rest'].map((group) => (
          <div className="preset-group" key={group}>
            <div className="preset-head">
              <span className={`preset-dot ${group}`} aria-hidden="true" />
              <span>{group === 'work' ? 'Work' : 'Rest'}</span>
            </div>
            <div className="preset-row">
              {PRESETS[group].map((minutes) => (
                <button
                  key={minutes}
                  className="preset-chip"
                  aria-pressed={mode === group && duration === minutes * 60}
                  onClick={() => setMode(group, minutes * 60)}
                >
                  {minutes}m
                </button>
              ))}
              <button
                className="preset-add"
                aria-label={`Custom ${group === 'work' ? 'work' : 'rest'} timer`}
                onClick={() => openCustom(group)}
              >
                <Plus size={17} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </section>

      <CustomTimerSheet
        open={customOpen.open}
        mode={customOpen.mode}
        initialMinutes={customMinutes[customOpen.mode]}
        onClose={() => setCustomOpen((current) => ({ ...current, open: false }))}
        onSet={applyCustom}
      />
    </>
  )
}
