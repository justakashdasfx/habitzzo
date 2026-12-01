import { useRef, useState } from 'react'
import { DownloadSimple, UploadSimple } from '../phosphor'
import { useStore, COLS } from '../store'
import { syncNow } from '../sync'
import Seg from '../components/Seg'

const STATUS = {
  off: 'Not connected',
  syncing: 'Syncing…',
  synced: 'Up to date',
  offline: 'Offline. Changes will sync when you reconnect.',
  badkey: 'Sync key doesn’t match. Check it and try again.',
  error: 'Sync failed. It will retry.',
}

export default function Settings() {
  const { settings, theme, syncKey, sync, setSettings, setTheme, setSyncKey, importData } = useStore()
  const fileRef = useRef(null)
  const [msg, setMsg] = useState('')

  const exportData = () => {
    const blob = new Blob([JSON.stringify(useStore.getState().data(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `health-tracker-${new Date().toISOString().slice(0, 10)}.json`
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMsg('Backup exported.')
  }

  const onImport = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!data || typeof data !== 'object' || !COLS.some((col) => data[col] && typeof data[col] === 'object')) {
        throw new Error('bad backup')
      }
      importData(data)
      setMsg('Backup imported.')
    } catch {
      setMsg('That file isn’t a valid backup.')
    }
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="page-sub">Your profile, units and backup.</p>
        </div>
      </header>

      <div className="section-head"><h2>Profile</h2></div>
      <div className="card">
        <div className="setting-row stack">
          <div className="setting-copy">
            <span className="setting-title">Name</span>
            <span className="setting-hint">Used in the greeting on Home.</span>
          </div>
          <input
            className="field"
            value={settings.name}
            onChange={(e) => setSettings({ name: e.target.value })}
            autoComplete="given-name"
            enterKeyHint="done"
            placeholder="Your name"
            aria-label="Name"
          />
        </div>
      </div>

      <div className="section-head"><h2>Appearance</h2></div>
      <div className="card">
        <div className="setting-row">
          <div className="setting-copy">
            <span className="setting-title">Theme</span>
            <span className="setting-hint">Applies on this device only.</span>
          </div>
          <Seg
            label="Theme"
            value={theme}
            onChange={setTheme}
            options={[['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]}
          />
        </div>
      </div>

      <div className="section-head"><h2>Units</h2></div>
      <div className="card">
        <div className="setting-row">
          <div className="setting-copy">
            <span className="setting-title">Weight</span>
            <span className="setting-hint">Stored in kg, shown in your choice.</span>
          </div>
          <Seg
            label="Weight unit"
            value={settings.weightUnit}
            onChange={(weightUnit) => setSettings({ weightUnit })}
            options={[['kg', 'kg'], ['lb', 'lb']]}
          />
        </div>
        <div className="setting-row">
          <div className="setting-copy">
            <span className="setting-title">Body measurements</span>
            <span className="setting-hint">Stored in cm, shown in your choice.</span>
          </div>
          <Seg
            label="Body measurement unit"
            value={settings.lengthUnit}
            onChange={(lengthUnit) => setSettings({ lengthUnit })}
            options={[['cm', 'cm'], ['in', 'in']]}
          />
        </div>
      </div>

      <div className="section-head"><h2>Calendar</h2></div>
      <div className="card">
        <div className="setting-row">
          <div className="setting-copy">
            <span className="setting-title">Week starts on</span>
            <span className="setting-hint">Used by Stats and weekly views.</span>
          </div>
          <Seg
            label="Week starts on"
            value={settings.weekStart || 'mon'}
            onChange={(weekStart) => setSettings({ weekStart })}
            options={[['sun', 'Sun'], ['mon', 'Mon'], ['sat', 'Sat']]}
          />
        </div>
      </div>

      <div className="section-head"><h2>Sync</h2></div>
      <div className="card">
        <label className="setting-row stack" htmlFor="sync-key">
          <span className="setting-copy">
            <span className="setting-title">Sync key</span>
            <span className="setting-hint">The same key on every device. Changes sync automatically when a key is set.</span>
          </span>
          <input
            id="sync-key"
            className="field"
            type="password"
            defaultValue={syncKey}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            enterKeyHint="done"
            placeholder="Paste your sync key"
            onBlur={(e) => {
              const next = e.target.value.trim()
              if (next !== syncKey) {
                setSyncKey(next)
                syncNow()
              }
            }}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
          />
        </label>
        <div className="setting-row">
          <span className="status" role="status">
            <span className={'status-dot ' + (sync || 'off')} aria-hidden="true" />
            {STATUS[sync] || STATUS.off}
          </span>
          <button className="btn" onClick={syncNow}>Sync now</button>
        </div>
      </div>

      <div className="section-head"><h2>Data</h2></div>
      <div className="card">
        <div className="setting-row stack">
          <div className="setting-copy">
            <span className="setting-title">Backup</span>
            <span className="setting-hint">Export a JSON copy or restore one from another device.</span>
          </div>
          <div className="settings-actions">
            <button className="btn" onClick={exportData}>
              <DownloadSimple size={16} /> Export
            </button>
            <button className="btn" onClick={() => fileRef.current?.click()}>
              <UploadSimple size={16} /> Import
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
          </div>
        </div>
      </div>

      {msg && <p className="note muted" role="status">{msg}</p>}
    </>
  )
}
