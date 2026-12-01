import { useEffect, useState } from 'react'
import { ArrowLeft, Plus, Trash } from '../phosphor'
import { toast } from 'sonner'
import { useStore } from '../store'
import { today, uid } from '../lib'
import { addDays, shortDate } from '../lib/dates'
import { MEASURE_TYPES, measureMeta } from '../lib/measures'
import { changeLabel, formatValue, toDisplay, unitFor } from '../lib/units'
import MeasureChart, { smoothSeries } from '../components/MeasureChart'
import MeasureSheet from '../components/MeasureSheet'
import Seg from '../components/Seg'
import SettingsButton from '../components/SettingsButton'
import '../styles/track.css'

const RANGES = [['7', '7D'], ['30', '30D'], ['90', '90D'], ['all', 'All']]

function groupMeasures(records) {
  const groups = new Map()
  for (const record of records) {
    if (!groups.has(record.type)) {
      groups.set(record.type, { key: record.type, meta: measureMeta(record), entries: [] })
    }
    groups.get(record.type).entries.push(record)
  }
  const order = (group) => {
    const index = MEASURE_TYPES.findIndex((type) => type.key === group.key)
    return index === -1 ? MEASURE_TYPES.length : index
  }
  return [...groups.values()].sort((a, b) => order(a) - order(b) || a.meta.label.localeCompare(b.meta.label))
}

export default function Track() {
  const measuresMap = useStore((s) => s.measures)
  const settings = useStore((s) => s.settings)
  const put = useStore((s) => s.put)
  const remove = useStore((s) => s.remove)
  const [sheet, setSheet] = useState({ open: false, type: null })
  const [selected, setSelected] = useState(null)
  const [range, setRange] = useState('30')

  const records = Object.values(measuresMap)
    .filter((record) => !record.deleted && record.date && Number.isFinite(Number(record.value)))
    .sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.updatedAt || 0) - (b.updatedAt || 0))
  const groups = groupMeasures(records)
  const customTypes = groups
    .filter((group) => group.meta.custom)
    .map((group) => ({ type: group.key, label: group.meta.label }))

  const save = (record) => {
    put('measures', uid(), record)
    setSheet((current) => ({ ...current, open: false }))
  }

  const onDelete = (entry, group) => {
    remove('measures', entry.id)
    if (group.entries.length === 1) setSelected(null)
    toast('Measurement deleted', {
      action: { label: 'Undo', onClick: () => put('measures', entry.id, { deleted: false }) },
    })
  }

  const openAdd = (type = null) => setSheet({ open: true, type })

  useEffect(() => {
    const open = () => setSheet({ open: true, type: selected || null })
    addEventListener('ht:add-measurement', open)
    return () => removeEventListener('ht:add-measurement', open)
  }, [selected])

  if (selected) {
    const group = groups.find((item) => item.key === selected)
    if (group) {
      const { meta } = group
      const unit = unitFor(meta.kind, settings)
      const latest = group.entries[group.entries.length - 1]
      const cutoff = range === 'all' ? null : addDays(today(), -Number(range) + 1)
      const filtered = cutoff ? group.entries.filter((entry) => entry.date >= cutoff) : group.entries
      const displayEntries = filtered.map((entry) => ({
        ...entry,
        value: toDisplay(meta.kind, entry.value, settings),
      }))
      const latestDisplay = toDisplay(meta.kind, latest.value, settings)
      const change = displayEntries.length > 1
        ? displayEntries[displayEntries.length - 1].value - displayEntries[0].value
        : null
      const trend = meta.kind === 'weight' && displayEntries.length > 1
        ? smoothSeries(displayEntries.map((entry) => entry.value))
        : undefined

      return (
        <>
          <header className="detail-head">
            <button className="iconbtn plain" aria-label="Back to measurements" onClick={() => setSelected(null)}>
              <ArrowLeft size={19} />
            </button>
            <div className="detail-title">
              <p className="eyebrow">Body</p>
              <h1>{meta.label}</h1>
            </div>
            <SettingsButton />
          </header>

          <div className="card measure-summary">
            <p className="eyebrow">Latest</p>
            <p className="measure-latest">
              {formatValue(latestDisplay)} <span>{unit}</span>
            </p>
            <p className="measure-subline">
              {shortDate(latest.date)}
              {change !== null && (
                <span className="measure-change">
                  {' · '}{changeLabel(change, unit)}{range === 'all' ? ' all time' : ` in ${range} days`}
                </span>
              )}
            </p>

            <Seg label="Chart range" value={range} onChange={setRange} options={RANGES} />

            {displayEntries.length ? (
              <>
                <MeasureChart entries={displayEntries} trend={trend} />
                <p className="chart-range">
                  {shortDate(displayEntries[0].date)} – {shortDate(displayEntries[displayEntries.length - 1].date)}
                  {meta.kind === 'weight' && displayEntries.length > 2 && <span> · dashed line is the trend</span>}
                </p>
              </>
            ) : (
              <p className="chart-empty">No entries in this range.</p>
            )}
          </div>

          <div className="section-head">
            <h2>History</h2>
            <span className="count">{group.entries.length}</span>
          </div>
          <div className="card measure-history">
            {[...group.entries].reverse().map((entry) => (
              <div className="measure-entry" key={entry.id}>
                <span className="entry-date">{shortDate(entry.date)}</span>
                <span className="entry-value mono">
                  {formatValue(toDisplay(meta.kind, entry.value, settings))} <small>{unit}</small>
                </span>
                <button
                  className="entry-delete"
                  aria-label={`Delete ${meta.label} entry from ${shortDate(entry.date)}`}
                  onClick={() => onDelete(entry, group)}
                >
                  <Trash size={15} />
                </button>
              </div>
            ))}
          </div>

          <MeasureSheet
            open={sheet.open}
            onClose={() => setSheet((current) => ({ ...current, open: false }))}
            onSave={save}
            defaultType={sheet.type}
            customTypes={customTypes}
            settings={settings}
          />
        </>
      )
    }
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Track</h1>
          <p className="page-sub">Body measurements over time.</p>
        </div>
        <SettingsButton />
      </header>

      {groups.length === 0 ? (
        <section className="card empty">
          <span className="empty-icon"><Plus size={22} /></span>
          <h2>No measurements yet</h2>
          <p>Add your first weight or body measurement. It will become a chart you can read over time.</p>
          <button className="btn primary" onClick={() => openAdd()}>
            <Plus size={16} weight="bold" /> Add measurement
          </button>
        </section>
      ) : (
        <>
          <div className="section-head">
            <h2>Latest</h2>
            <span className="count">{groups.length} tracked</span>
          </div>
          <div className="measure-grid">
            {groups.map((group) => {
              const latest = group.entries[group.entries.length - 1]
              const previous = group.entries[group.entries.length - 2]
              const unit = unitFor(group.meta.kind, settings)
              const value = toDisplay(group.meta.kind, latest.value, settings)
              const difference = previous
                ? value - toDisplay(group.meta.kind, previous.value, settings)
                : null
              return (
                <button className="measure-card card" key={group.key} onClick={() => { setSelected(group.key); setRange('30') }}>
                  <span className="measure-label">{group.meta.label}</span>
                  <span className="measure-value">{formatValue(value)} <small>{unit}</small></span>
                  <span className="measure-meta">
                    {shortDate(latest.date)}
                    {difference !== null && <span className="measure-change"> · {changeLabel(difference, unit)}</span>}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="track-hint">Tap a measurement to see its chart and history.</p>
        </>
      )}

      <MeasureSheet
        open={sheet.open}
        onClose={() => setSheet((current) => ({ ...current, open: false }))}
        onSave={save}
        defaultType={sheet.type}
        customTypes={customTypes}
        settings={settings}
      />
    </>
  )
}
