import { useEffect, useState } from 'react'
import { Drawer } from 'vaul'
import { CaretDown, X } from '../phosphor'
import { today, uid } from '../lib'
import { MEASURE_TYPES, measureMeta } from '../lib/measures'
import { fromDisplay, unitFor } from '../lib/units'
import '../styles/habits.css'

export default function MeasureSheet({ open, onClose, onSave, defaultType, customTypes = [], settings }) {
  const [type, setType] = useState('weight')
  const [date, setDate] = useState(today())
  const [value, setValue] = useState('')
  const [name, setName] = useState('')

  useEffect(() => {
    if (!open) return
    setType(defaultType || 'weight')
    setDate(today())
    setValue('')
    setName('')
  }, [open, defaultType])

  const existingCustom = customTypes.find((item) => item.type === type)
  const isNew = type === '__new__'
  const meta = isNew
    ? { label: name.trim() || 'Custom', kind: 'length' }
    : existingCustom
      ? { label: existingCustom.label, kind: 'length' }
      : measureMeta({ type })
  const unit = unitFor(meta.kind, settings)
  const parsed = parseFloat(value.replace(',', '.'))
  const valid = Number.isFinite(parsed) && parsed > 0 && date.length === 10 && (!isNew || name.trim().length > 0)

  const submit = (event) => {
    event.preventDefault()
    if (!valid) return

    if (isNew) {
      onSave({
        type: `custom:${uid()}`,
        name: name.trim(),
        kind: 'length',
        date,
        value: fromDisplay('length', parsed, settings),
      })
    } else {
      onSave({
        type,
        ...(existingCustom ? { name: existingCustom.label, kind: 'length' } : {}),
        date,
        value: fromDisplay(meta.kind, parsed, settings),
      })
    }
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
                <p className="eyebrow">Body</p>
                <Drawer.Title className="sheet-title">Add measurement</Drawer.Title>
                <Drawer.Description className="sheet-desc">One number, with the date it was taken.</Drawer.Description>
              </div>
              <Drawer.Close asChild>
                <button type="button" className="iconbtn sheet-close" aria-label="Close">
                  <X size={18} />
                </button>
              </Drawer.Close>
            </header>

            <div className="sheet-body">
              <label className="field-group">
                <span className="field-label">Measurement</span>
                <span className="select-wrap">
                  <select className="field" value={type} onChange={(event) => setType(event.target.value)}>
                    {MEASURE_TYPES.map((item) => (
                      <option key={item.key} value={item.key}>{item.label}</option>
                    ))}
                    {customTypes.map((item) => (
                      <option key={item.type} value={item.type}>{item.label}</option>
                    ))}
                    <option value="__new__">New custom measurement…</option>
                  </select>
                  <CaretDown size={15} aria-hidden="true" />
                </span>
              </label>

              {isNew && (
                <label className="field-group">
                  <span className="field-label">Name</span>
                  <input
                    className="field"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Forearm"
                    autoComplete="off"
                  />
                </label>
              )}

              <div className="field-two">
                <label className="field-group">
                  <span className="field-label">Value <em>{unit}</em></span>
                  <input
                    className="field"
                    inputMode="decimal"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    placeholder="0.0"
                    autoComplete="off"
                    autoFocus
                  />
                </label>
                <label className="field-group">
                  <span className="field-label">Date</span>
                  <input
                    className="field"
                    type="date"
                    value={date}
                    max={today()}
                    onChange={(event) => setDate(event.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="sheet-actions">
              <button type="submit" className="btn primary" disabled={!valid}>
                Add measurement
              </button>
            </div>
          </form>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
