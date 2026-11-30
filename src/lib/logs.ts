import { supabase } from './supabase'

export type SleepLog = {
  night: string // YYYY-MM-DD the user went to bed
  quality: number // 1–5
  note?: string
  createdAt: string // ISO
}

const KEY = 'drift-logs'

export function readLocalLogs(): SleepLog[] {
  try {
    const raw = localStorage.getItem(KEY)
    const list = raw ? (JSON.parse(raw) as SleepLog[]) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function writeLocalLogs(list: SleepLog[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* ignore */
  }
}

export function localDateKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function lastNightKey(now = new Date()): string {
  const d = new Date(now)
  d.setDate(d.getDate() - 1)
  return localDateKey(d)
}

// One log per night — saving again overwrites that night's rating.
export async function saveLog(night: string, quality: number, note?: string): Promise<void> {
  const entry: SleepLog = { night, quality, note, createdAt: new Date().toISOString() }
  const rest = readLocalLogs().filter((l) => l.night !== night)
  writeLocalLogs([entry, ...rest])
  if (!supabase) return
  const { data: u } = await supabase.auth.getUser()
  if (!u.user) return
  const { error } = await supabase.from('sleep_logs').upsert(
    { user_id: u.user.id, night, quality, note: note ?? null },
    { onConflict: 'user_id,night' },
  )
  if (error) console.error('Could not sync sleep log', error.message)
}

type LogRow = {
  night: string
  quality: number
  note: string | null
  created_at: string
}

export async function loadLogs(): Promise<SleepLog[]> {
  const local = readLocalLogs()
  if (!supabase) return local
  const { data: u } = await supabase.auth.getUser()
  if (!u.user) return local
  const { data, error } = await supabase
    .from('sleep_logs')
    .select('night,quality,note,created_at')
    .order('night', { ascending: false })
  if (error) {
    console.error('Could not load sleep logs', error.message)
    return local
  }
  const remote: SleepLog[] = (data as LogRow[]).map((r) => ({
    night: r.night,
    quality: r.quality,
    note: r.note ?? undefined,
    createdAt: r.created_at,
  }))
  const remoteNights = new Set(remote.map((r) => r.night))
  const unsynced = local.filter((l) => !remoteNights.has(l.night))
  for (const l of unsynced) {
    void supabase
      .from('sleep_logs')
      .upsert(
        { user_id: u.user.id, night: l.night, quality: l.quality, note: l.note ?? null },
        { onConflict: 'user_id,night' },
      )
      .then(({ error }) => {
        if (error) console.error('Could not backfill sleep log', error.message)
      })
  }
  const merged = [...remote, ...unsynced]
  merged.sort((a, b) => b.night.localeCompare(a.night))
  writeLocalLogs(merged)
  return merged
}
