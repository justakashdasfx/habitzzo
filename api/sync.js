// POST /api/sync  — body: full client state. Returns the merged state.
// Env vars (Vercel): SYNC_KEY, plus the Upstash REST url/token (added automatically by the Upstash integration).
import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
})
const KEY = 'health-tracker:state'
const COLS = ['habits', 'logs', 'measures', 'moods']

// Per record, the newest updatedAt wins. Deleted records stay as tombstones (deleted: true).
function merge(a, b) {
  const out = {}
  for (const c of COLS) {
    out[c] = { ...(a[c] || {}) }
    for (const [id, r] of Object.entries(b[c] || {})) {
      const x = out[c][id]
      if (!x || r.updatedAt > x.updatedAt) out[c][id] = r
    }
  }
  const sa = a.settings, sb = b.settings
  out.settings = !sa || (sb && sb.updatedAt > sa.updatedAt) ? sb : sa
  return out
}

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store')
  if (req.method !== 'POST') return res.status(405).end()
  if (!process.env.SYNC_KEY || req.headers['x-sync-key'] !== process.env.SYNC_KEY)
    return res.status(401).json({ error: 'bad key' })
  const stored = (await redis.get(KEY)) || {}
  const merged = merge(stored, req.body || {})
  await redis.set(KEY, merged)
  res.status(200).json(merged)
}
