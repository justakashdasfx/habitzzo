// Accessible segmented control (radio group with arrow-key support)
export default function Seg({ label, value, options, onChange }) {
  const move = (event, next) => {
    event.preventDefault()
    onChange(options[next][0])
    const buttons = event.currentTarget.parentElement?.querySelectorAll('button')
    buttons?.[next]?.focus()
  }

  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map(([v, l], index) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          tabIndex={value === v ? 0 : -1}
          onClick={() => onChange(v)}
          onKeyDown={(event) => {
            const last = options.length - 1
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') move(event, index === last ? 0 : index + 1)
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') move(event, index === 0 ? last : index - 1)
            if (event.key === 'Home') move(event, 0)
            if (event.key === 'End') move(event, last)
          }}
        >
          {l}
        </button>
      ))}
    </div>
  )
}
