export const MEASURE_TYPES = [
  { key: 'weight', label: 'Weight', kind: 'weight' },
  { key: 'bodyFat', label: 'Body fat', kind: 'percent' },
  { key: 'chest', label: 'Chest', kind: 'length' },
  { key: 'waist', label: 'Waist', kind: 'length' },
  { key: 'hips', label: 'Hips', kind: 'length' },
  { key: 'shoulders', label: 'Shoulders', kind: 'length' },
  { key: 'arms', label: 'Arms', kind: 'length' },
  { key: 'thighs', label: 'Thighs', kind: 'length' },
  { key: 'calves', label: 'Calves', kind: 'length' },
  { key: 'neck', label: 'Neck', kind: 'length' },
]

export const MEASURE_BY_KEY = Object.fromEntries(MEASURE_TYPES.map((type) => [type.key, type]))

export const measureMeta = (record) => {
  if (MEASURE_BY_KEY[record.type]) return MEASURE_BY_KEY[record.type]
  return {
    key: record.type,
    label: record.name || 'Custom',
    kind: record.kind || 'length',
    custom: true,
  }
}
