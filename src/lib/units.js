// Values are stored in kg, cm and percent. Display conversion happens here so
// switching units never changes the stored data.
const KG_PER_LB = 0.45359237
const CM_PER_IN = 2.54

export const unitFor = (kind, settings) => {
  if (kind === 'weight') return settings.weightUnit || 'kg'
  if (kind === 'length') return settings.lengthUnit || 'cm'
  return '%'
}

export const toDisplay = (kind, value, settings) => {
  if (kind === 'weight') return (settings.weightUnit || 'kg') === 'lb' ? value / KG_PER_LB : value
  if (kind === 'length') return (settings.lengthUnit || 'cm') === 'in' ? value / CM_PER_IN : value
  return value
}

export const fromDisplay = (kind, value, settings) => {
  if (kind === 'weight') return (settings.weightUnit || 'kg') === 'lb' ? value * KG_PER_LB : value
  if (kind === 'length') return (settings.lengthUnit || 'cm') === 'in' ? value * CM_PER_IN : value
  return value
}

export const formatValue = (value, digits = 1) => {
  if (!Number.isFinite(value)) return '—'
  const rounded = Math.round(value * 10 ** digits) / 10 ** digits
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(digits)
}

export const changeLabel = (difference, unit) => {
  if (!Number.isFinite(difference) || difference === 0) return 'No change'
  return `${difference > 0 ? '+' : '−'}${formatValue(Math.abs(difference))} ${unit}`
}
