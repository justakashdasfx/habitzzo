import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './styles/tokens.css'
import './styles/app.css'
import './styles/vaul.css'
import App from './App'
import { useStore } from './store'
import { applyTheme, watchSystemTheme } from './theme'
import { startSync } from './sync'

applyTheme(useStore.getState().theme)
useStore.subscribe((s, p) => { if (s.theme !== p.theme) applyTheme(s.theme) })
watchSystemTheme(() => {
  if (useStore.getState().theme === 'system') applyTheme('system')
})
startSync()

// The service worker makes the installed app load without a connection.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

createRoot(document.getElementById('root')).render(<App />)
