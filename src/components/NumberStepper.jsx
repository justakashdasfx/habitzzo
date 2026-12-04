import { useEffect, useRef, useState } from 'react'
import { Minus, Plus } from '../phosphor'

// Number habit control: −/+ buttons plus a direct-entry field. The field is
// local while typing so the caret never jumps, and commits on blur or Enter.
export default function NumberStepper({ habit, value, onChange }) {
  const [draft, setDraft] = useState(String(value))
  const inputRef = useRef(null)
  useEffect(() => setDraft(String(value)), [value])

  const parse = (raw) => {
    const n = parseFloat(String(raw).replace(',', '.'))
    return Number.isFinite(n) ? Math.max(0, n) : 0
  }

  const commit = (raw = draft) => {
    const next = parse(raw)
    setDraft(String(next))
    if (next !== value) onChange(next)
  }

  const step = (delta) => {
    // Read the field first: tapping + also blurs the input, and the blur state
    // update may not have rendered yet.
    const next = Math.max(0, parse(inputRef.current?.value ?? draft) + delta)
    setDraft(String(next))
    if (next !== value) onChange(next)
  }

  return (
    <div className="stepper">
      <button type="button" className="step-btn" aria-label={`Decrease ${habit.name}`} onClick={() => step(-1)}>
        <Minus size={15} weight="bold" aria-hidden="true" />
      </button>
      <div className="step-field">
        <label className="sr-only" htmlFor={`amount-${habit.id}`}>{habit.name} amount</label>
        <input
          ref={inputRef}
          id={`amount-${habit.id}`}
          inputMode="decimal"
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={() => commit()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
            if (e.key === 'Escape') { setDraft(String(value)); e.currentTarget.blur() }
          }}
        />
        {habit.type === 'number' ? (
          <span className="step-target">/ {habit.target}{habit.unit ? ` ${habit.unit}` : ''}</span>
        ) : habit.unit ? (
          <span className="step-target">{habit.unit}</span>
        ) : null}
      </div>
      <button type="button" className="step-btn" aria-label={`Increase ${habit.name}`} onClick={() => step(1)}>
        <Plus size={15} weight="bold" aria-hidden="true" />
      </button>
    </div>
  )
}
