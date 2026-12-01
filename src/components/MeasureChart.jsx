import { useId } from 'react'
import { parseDate, shortDate } from '../lib/dates'

export const smoothSeries = (values, window = 5) =>
  values.map((_, index) => {
    const start = Math.max(0, index - window + 1)
    const slice = values.slice(start, index + 1)
    return slice.reduce((sum, value) => sum + value, 0) / slice.length
  })

export default function MeasureChart({ entries, trend }) {
  const gradientId = useId().replace(/:/g, '')
  if (!entries.length) return null

  const width = 340
  const height = 168
  const pad = { left: 8, right: 8, top: 16, bottom: 16 }
  const values = [...entries.map((entry) => entry.value), ...(trend || [])]
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (min === max) {
    min -= 1
    max += 1
  }
  const span = max - min
  const times = entries.map((entry) => parseDate(entry.date).getTime())
  const firstTime = Math.min(...times)
  const lastTime = Math.max(...times)
  const x = (index) => {
    if (entries.length === 1 || firstTime === lastTime) return width / 2
    return pad.left + ((times[index] - firstTime) / (lastTime - firstTime)) * (width - pad.left - pad.right)
  }
  const y = (value) => pad.top + (1 - (value - min) / span) * (height - pad.top - pad.bottom)
  const line = entries.map((entry, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)},${y(entry.value).toFixed(1)}`).join(' ')
  const area = entries.length > 1
    ? `M${x(0).toFixed(1)},${(height - pad.bottom).toFixed(1)} ${line.slice(1)} L${x(entries.length - 1).toFixed(1)},${(height - pad.bottom).toFixed(1)} Z`
    : ''
  const trendLine = trend?.length
    ? trend.map((value, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(' ')
    : ''
  const middle = Math.floor((entries.length - 1) / 2)

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Measurement chart">
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--select)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--select)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {area && <path d={area} fill={`url(#${gradientId})`} />}
        {trendLine && <path d={trendLine} className="chart-trend" />}
        <path d={line} className="chart-line" />
        {entries.length > 0 && (
          <circle cx={x(entries.length - 1)} cy={y(entries[entries.length - 1].value)} r="4" className="chart-dot" />
        )}
      </svg>
      <div className="chart-axis">
        <span>{shortDate(entries[0].date)}</span>
        {entries.length > 2 && <span>{shortDate(entries[middle].date)}</span>}
        {entries.length > 1 && <span>{shortDate(entries[entries.length - 1].date)}</span>}
      </div>
    </div>
  )
}
