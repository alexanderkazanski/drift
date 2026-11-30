import { supabase } from './supabase'

export type SleepSession = {
  id: string
  soundscapeId: string
  seconds: number
  targetSeconds: number
  completed: boolean // played through the timer + fade
  createdAt: string // ISO
}

const KEY = 'drift-sessions'

export function readLocalSessions(): SleepSession[] {
  try {
    const raw = localStorage.getItem(KEY)
    const list = raw ? (JSON.parse(raw) as SleepSession[]) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function writeLocalSessions(list: SleepSession[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* storage full/blocked — session still exists in memory */
  }
}

export async function saveSession(s: SleepSession): Promise<void> {
  writeLocalSessions([s, ...readLocalSessions()])
  if (!supabase) return
  const { data: u } = await supabase.auth.getUser()
  if (!u.user) return
  const { error } = await supabase.from('sleep_sessions').insert({
    id: s.id,
    soundscape: s.soundscapeId,
    seconds: s.seconds,
    target_seconds: s.targetSeconds,
    completed: s.completed,
  })
  if (error) console.error('Could not sync session', error.message)
}

type SessionRow = {
  id: string
  soundscape: string
  seconds: number
  target_seconds: number
  completed: boolean
  created_at: string
}

// Merge local + remote (remote wins on id collision); push any locals the
// server has never seen, e.g. sessions recorded while signed out.
export async function loadSessions(): Promise<SleepSession[]> {
  const local = readLocalSessions()
  if (!supabase) return local
  const { data: u } = await supabase.auth.getUser()
  if (!u.user) return local
  const { data, error } = await supabase
    .from('sleep_sessions')
    .select('id,soundscape,seconds,target_seconds,completed,created_at')
    .order('created_at', { ascending: false })
  if (error) {
    console.error('Could not load sessions', error.message)
    return local
  }
  const remote = (data as SessionRow[]).map((r) => ({
    id: r.id,
    soundscapeId: r.soundscape,
    seconds: r.seconds,
    targetSeconds: r.target_seconds,
    completed: r.completed,
    createdAt: r.created_at,
  }))
  const seen = new Set(remote.map((r) => r.id))
  const unsynced = local.filter((l) => !seen.has(l.id))
  for (const s of unsynced) {
    void supabase
      .from('sleep_sessions')
      .insert({
        id: s.id,
        soundscape: s.soundscapeId,
        seconds: s.seconds,
        target_seconds: s.targetSeconds,
        completed: s.completed,
      })
      .then(({ error }) => {
        if (error) console.error('Could not backfill session', error.message)
      })
  }
  const merged = [...remote, ...unsynced]
  merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  writeLocalSessions(merged)
  return merged
}
