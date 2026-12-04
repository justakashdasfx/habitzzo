# Health Tracker — setup

## Deploy

1. Put this folder in a GitHub repo and import it in Vercel (framework preset: Vite).
2. In Vercel: Storage → add **Upstash Redis** (free). It adds the REST url/token env vars automatically.
3. In Vercel: Settings → Environment Variables → add `SYNC_KEY` with a long random string. Redeploy.
4. Open the deployed site on your phone → Settings → paste the same key into **Sync key**.
5. Add to home screen to install it.

## Local development

```bash
npm install
npm run dev
```

`npm run dev` has no `/api`, so sync won't work locally. Use `vercel dev` if you want to test sync.

To test the installed/offline shell:

```bash
npm run build
npm run preview
```

The service worker is only registered in production builds. After the first visit, reload once so the app shell is cached, then you can turn off the network and reopen the app.

## What is in this build

- Home, Habits, Timer, Stats, Track and Settings.
- Daily checklist, goal and log habits, reorder, archive, delete with undo.
- Daily or weekday schedules for habits. Off days are skipped in streaks and completion.
- Backlogging: use the date arrows or date picker on Home to log a previous day.
- Focus/rest timer with presets, custom scroll picker and daily session bar.
- Streaks, 7/30-day completion, 12-week heatmap, best weekday, weekly number-habit bars.
- Body measurements (weight, body fat and body sizes), custom measurements, charts with 7D / 30D / 90D / All ranges, weight trend and history.
- Week start, units, theme, JSON export/import.
- Offline-first local data, with optional sync through Upstash Redis.
- PWA manifest, home-screen icons and an offline app shell.

Mood is intentionally not included in this build.

## Check on a real phone

Emulation can't verify these:

- The docked tab bar clears the home indicator and doesn't jump when browser bars hide.
- Focusing a number or date field doesn't zoom the page or get covered by the keyboard.
- Tapping a habit gives immediate feedback with no grey flash or sticky hover.
- The habit sheet drag feels smooth and dismisses in the direction it entered.
- Light/dark status-bar colours match when installed as a PWA.
