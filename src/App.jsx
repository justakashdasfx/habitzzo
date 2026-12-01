import { useEffect, useState } from 'react'
import { House, ListChecks, ChartLineUp, Ruler, Plus } from './phosphor'
import { Toaster } from 'sonner'
import { useStore } from './store'
import { createHabit } from './lib/habits'
import Home from './screens/Home'
import Habits from './screens/Habits'
import Stats from './screens/Stats'
import Track from './screens/Track'
import Settings from './screens/Settings'
import HabitSheet from './components/HabitSheet'

// Four navigation destinations. Settings lives behind the top-right gear.
const TABS = [
  ['home', 'Home', House],
  ['habits', 'Habits', ListChecks],
  ['stats', 'Stats', ChartLineUp],
  ['track', 'Track', Ruler],
]
const ROUTES = [...TABS.map((tab) => tab[0]), 'settings']
const read = () => (ROUTES.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home')

export default function App() {
  const [tab, setTab] = useState(read)
  const [addOpen, setAddOpen] = useState(false)
  const theme = useStore((s) => s.theme)
  const habitsMap = useStore((s) => s.habits)
  const put = useStore((s) => s.put)

  useEffect(() => {
    const onHash = () => setTab(read())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  const addHabit = (d) => {
    createHabit(d, habitsMap, put)
    setAddOpen(false)
  }

  const quickAdd = () => {
    if (tab === 'track') {
      window.dispatchEvent(new Event('ht:add-measurement'))
      return
    }
    setAddOpen(true)
  }

  const screens = {
    home: <Home />,
    habits: <Habits />,
    stats: <Stats />,
    track: <Track />,
    settings: <Settings />,
  }

  return (
    <div className="app">
      {/* key remounts the screen on tab change, which also resets scroll to the top */}
      <main className="screen" key={tab}>{screens[tab]}</main>

      {tab !== 'settings' && (
        <button
          className="fab"
          aria-label={tab === 'track' ? 'Add measurement' : 'Add habit'}
          onClick={quickAdd}
        >
          <Plus size={24} weight="bold" aria-hidden="true" />
        </button>
      )}

      <nav className="tabbar" aria-label="Main">
        {TABS.map(([id, label, Icon]) => (
          <a key={id} href={'#' + id} className="tab" aria-current={tab === id ? 'page' : undefined}>
            <Icon size={21} weight={tab === id ? 'fill' : 'regular'} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <HabitSheet
        open={addOpen}
        habit={null}
        onClose={() => setAddOpen(false)}
        onSave={addHabit}
      />

      <Toaster
        theme={theme}
        position="bottom-center"
        offset="164px"
        mobileOffset="164px"
        toastOptions={{ classNames: { toast: 'ht-toast' } }}
      />
    </div>
  )
}
