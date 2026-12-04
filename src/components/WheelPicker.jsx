import { useEffect, useRef } from 'react'

const ITEM_HEIGHT = 36

export default function WheelPicker({ values, value, onChange, label, format = String }) {
  const ref = useRef(null)
  const valueRef = useRef(value)
  valueRef.current = value

  useEffect(() => {
    const index = values.indexOf(valueRef.current)
    if (index >= 0 && ref.current) ref.current.scrollTop = index * ITEM_HEIGHT
    // Set the initial position only; scrolling is user-driven afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const select = (index) => {
    const next = values[Math.max(0, Math.min(values.length - 1, index))]
    if (next !== valueRef.current) onChange(next)
  }

  const onScroll = () => {
    if (!ref.current) return
    select(Math.round(ref.current.scrollTop / ITEM_HEIGHT))
  }

  return (
    <div className="wheel" role="listbox" aria-label={label}>
      <div
        className="wheel-scroll"
        ref={ref}
        onScroll={onScroll}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
          event.preventDefault()
          const direction = event.key === 'ArrowDown' ? 1 : -1
          const index = values.indexOf(valueRef.current) + direction
          select(index)
          ref.current?.scrollTo({ top: Math.max(0, index) * ITEM_HEIGHT, behavior: 'smooth' })
        }}
      >
        <div className="wheel-spacer" aria-hidden="true" />
        {values.map((item) => (
          <div
            key={item}
            className={'wheel-item' + (item === value ? ' is-active' : '')}
            role="option"
            aria-selected={item === value}
            onClick={() => {
              onChange(item)
              ref.current?.scrollTo({ top: values.indexOf(item) * ITEM_HEIGHT, behavior: 'smooth' })
            }}
          >
            {format(item)}
          </div>
        ))}
        <div className="wheel-spacer" aria-hidden="true" />
      </div>
    </div>
  )
}
