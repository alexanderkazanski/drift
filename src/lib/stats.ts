import type { SleepSession } from './sessions'
import type { SleepLog } from './logs'
import { soundscapeById } from './sounds'

export function totalSeconds(list: SleepSession[]): number {
  return list.reduce((s, x) => s + x.seconds, 0)
}

export function streakNights(list: SleepSession[], today = new Date()): number {
  const days = new Set(list.map((s) => s.createdAt.slice(0, 10)))
  const d = new Date(today)
  const key = (x: Date) => x.toISOString().slice(0, 10)
  let streak = 0
  if (!days.has(key(d))) d.setDate(d.getDate() - 1)
  while (days.has(key(d))) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

export function soundscapeCounts(list: SleepSession[]): { id: string; name: string; n: number }[] {
  const map = new Map<string, number>()
  for (const s of list) map.set(s.soundscapeId, (map.get(s.soundscapeId) ?? 0) + 1)
  return [...map.entries()]
    .map(([id, n]) => ({ id, name: soundscapeById(id)?.name ?? id, n }))
    .sort((a, b) => b.n - a.n)
}

export function averageQuality(logs: SleepLog[]): number | null {
  if (logs.length === 0) return null
  return logs.reduce((s, l) => s + l.quality, 0) / logs.length
}

export function sessionsThisWeek(list: SleepSession[], now = new Date()): number {
  const weekAgo = new Date(now)
  weekAgo.setDate(weekAgo.getDate() - 7)
  return list.filter((s) => new Date(s.createdAt) >= weekAgo).length
}
