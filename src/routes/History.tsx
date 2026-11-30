import { useEffect, useState } from 'react'
import { Flame, Clock, MoonStar, Check } from 'lucide-react'
import { loadSessions, type SleepSession } from '../lib/sessions'
import { loadLogs, saveLog, lastNightKey, type SleepLog } from '../lib/logs'
import { streakNights, totalSeconds, soundscapeCounts, averageQuality } from '../lib/stats'
import { soundscapeById } from '../lib/sounds'

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

function fmtLen(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const h = Math.floor(seconds / 3600)
  const m = Math.round((seconds % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export function History() {
  const [sessions, setSessions] = useState<SleepSession[]>([])
  const [logs, setLogs] = useState<SleepLog[]>([])

  useEffect(() => {
    void loadSessions().then(setSessions)
    void loadLogs().then(setLogs)
  }, [])

  const hours = Math.round((totalSeconds(sessions) / 3600) * 10) / 10
  const quality = averageQuality(logs)
  const counts = soundscapeCounts(sessions)
  const lastNight = lastNightKey()
  const ratedLastNight = logs.some((l) => l.night === lastNight)
  const logByNight = new Map(logs.map((l) => [l.night, l]))

  async function rate(n: number) {
    await saveLog(lastNight, n)
    setLogs(await loadLogs())
  }

  return (
    <div className="pt-4">
      <h1 className="display text-2xl mb-6">Your nights</h1>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card p-3 text-center">
          <Flame size={16} className="text-drift mx-auto mb-1" />
          <p className="text-xl font-semibold">{streakNights(sessions)}</p>
          <p className="text-[0.7rem] text-mist uppercase tracking-wide">night streak</p>
        </div>
        <div className="card p-3 text-center">
          <Clock size={16} className="text-drift mx-auto mb-1" />
          <p className="text-xl font-semibold">{hours}</p>
          <p className="text-[0.7rem] text-mist uppercase tracking-wide">hours played</p>
        </div>
        <div className="card p-3 text-center">
          <MoonStar size={16} className="text-drift mx-auto mb-1" />
          <p className="text-xl font-semibold">{quality ? quality.toFixed(1) : '—'}</p>
          <p className="text-[0.7rem] text-mist uppercase tracking-wide">avg rating</p>
        </div>
      </div>

      {!ratedLastNight && (
        <div className="card p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <div>
              <p className="font-semibold text-sm">Rate last night</p>
              <p className="text-xs text-mist mt-0.5">How was your sleep?</p>
            </div>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} className="calmdot" onClick={() => void rate(n)} aria-label={`Rate ${n} of 5`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {sessions.length === 0 && logs.length === 0 ? (
        <div className="card p-8 text-center text-mist text-sm">
          No nights yet — play a soundscape tonight and it will show up here.
        </div>
      ) : (
        <div className="space-y-2">
          {sessions.slice(0, 30).map((s) => {
            const log = logByNight.get(s.createdAt.slice(0, 10))
            return (
              <div key={s.id} className="card p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{soundscapeById(s.soundscapeId).name}</p>
                  <p className="text-xs text-mist">
                    {fmtDate(s.createdAt)} · {fmtLen(s.seconds)}
                    {s.completed ? ' · faded out' : ` · of ${fmtLen(s.targetSeconds)}`}
                  </p>
                </div>
                {s.completed && <Check size={15} className="text-drift shrink-0" />}
                {log && (
                  <span className="text-xs text-mist shrink-0" title="Sleep rating">
                    {'●'.repeat(log.quality)}
                    {'○'.repeat(5 - log.quality)}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}

      {counts.length > 0 && (
        <div className="mt-8">
          <h2 className="font-semibold text-sm mb-3">Most played</h2>
          <div className="space-y-1.5">
            {counts.slice(0, 5).map((c) => (
              <div key={c.id} className="flex items-center gap-3 text-sm">
                <span className="w-24 text-mist">{c.name}</span>
                <div className="flex-1 h-1.5 rounded-full bg-card overflow-hidden">
                  <div
                    className="h-full rounded-full bg-drift"
                    style={{ width: `${(c.n / counts[0].n) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-mist w-6 text-right">{c.n}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
