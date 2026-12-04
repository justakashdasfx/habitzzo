import { useEffect, useState } from 'react'
import { Drawer } from 'vaul'
import { Check, X } from '../phosphor'
import WheelPicker from './WheelPicker'
import '../styles/habits.css'

const MINUTES = Array.from({ length: 120 }, (_, index) => index + 1)

export default function CustomTimerSheet({ open, mode, initialMinutes, onClose, onSet }) {
  const [minutes, setMinutes] = useState(initialMinutes || 25)

  useEffect(() => {
    if (open) setMinutes(initialMinutes || 25)
  }, [open, mode, initialMinutes])

  const modeLabel = mode === 'work' ? 'Focus' : 'Rest'

  return (
    <Drawer.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="sheet-overlay" />
        <Drawer.Content className="sheet">
          <Drawer.Handle className="sheet-handle" />
          <form
            className="sheet-form"
            onSubmit={(event) => {
              event.preventDefault()
              onSet(minutes)
            }}
          >
            <header className="sheet-head">
              <div>
                <p className="eyebrow">Timer</p>
                <Drawer.Title className="sheet-title">Custom timer</Drawer.Title>
                <Drawer.Description className="sheet-desc">Set a duration for {modeLabel.toLowerCase()}.</Drawer.Description>
              </div>
              <Drawer.Close asChild>
                <button type="button" className="iconbtn sheet-close" aria-label="Close">
                  <X size={18} />
                </button>
              </Drawer.Close>
            </header>

            <div className="sheet-body">
              <div className="custom-timer-body">
                <span className="custom-timer-label">Minutes</span>
                <WheelPicker label="Minutes" values={MINUTES} value={minutes} onChange={setMinutes} />
                <span className="custom-timer-value">{minutes} min</span>
              </div>
            </div>

            <div className="sheet-actions">
              <button type="submit" className="btn primary">
                <Check size={16} weight="bold" />
                Set {modeLabel}
              </button>
            </div>
          </form>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
