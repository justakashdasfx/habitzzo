// theme: 'system' | 'light' | 'dark'. Colours switch in tokens.css via light-dark().
const metaColour = (dark) => (dark ? '#15171a' : '#f4f4f5')

export function applyTheme(t) {
  const root = document.documentElement
  t === 'system' ? root.removeAttribute('data-theme') : (root.dataset.theme = t)
  try { localStorage.setItem('ht-theme', t) } catch {}

  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  let meta = document.querySelector('meta[name=theme-color][data-live]')
  if (!meta) {
    document.querySelectorAll('meta[name=theme-color]').forEach((el) => el.remove())
    meta = Object.assign(document.createElement('meta'), { name: 'theme-color' })
    meta.dataset.live = '1'
    document.head.append(meta)
  }
  meta.content = metaColour(dark)
}

export function watchSystemTheme(onChange) {
  const mq = matchMedia('(prefers-color-scheme: dark)')
  const handler = () => onChange()
  // Safari before 14 only has the deprecated listener methods.
  if (mq.addEventListener) mq.addEventListener('change', handler)
  else mq.addListener(handler)
  return () => {
    if (mq.removeEventListener) mq.removeEventListener('change', handler)
    else mq.removeListener(handler)
  }
}
