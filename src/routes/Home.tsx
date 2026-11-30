import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Clock, MoonStar, Star } from 'lucide-react'
import { SOUNDSCAPES } from '../lib/sounds'
import { SOUND_ICONS } from '../lib/icons'
import { loadSessions, type SleepSession } from '../lib/sessions'
import { loadLogs, saveLog, lastNightKey, type SleepLog } from '../lib/logs'
import { streakNights, totalSeconds, averageQuality } from '../lib/stats'

export function Home() {
  const [sessions, setSessions] = useState<SleepSession[]>([])
  const [logs, setLogs] = useState<SleepLog[]>([])

  useEffect(() => {
    void loadSessions().then(setSessions)
    void loadLogs().then(setLogs)
  }, [])

  const hours = Math.round((totalSeconds(sessions) / 3600) * 10) / 10
  const streak = streakNights(sessions)
  const quality = averageQuality(logs)

  const lastNight = lastNightKey()
  const isMorning = new Date().getHours() < 12
  const needsCheckIn = isMorning && !logs.some((l) => l.night === lastNight)

  async function rate(n: number) {
    await saveLog(lastNight, n)
    setLogs(await loadLogs())
  }

  return (
    <div className="pt-4">
      <p className="eyebrow mb-1">Tonight</p>
      <h1 className="display text-3xl mb-2">What does sleep sound like?</h1>
      <p className="text-mist mb-6">Pick a sound, set a timer, and let it fade you out.</p>

      {needsCheckIn && (
        <div className="card p-4 mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div>
            <p className="font-semibold text-sm">How did you sleep last night?</p>
            <p className="text-xs text-mist mt-0.5">One tap — it builds your sleep picture.</p>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} className="calmdot" onClick={() => void rate(n)} aria-label={`Rate ${n} of 5`}>
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="card p-3 text-center">
          <Flame size={16} className="text-drift mx-auto mb-1" />
          <p className="text-xl font-semibold">{streak}</p>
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

      <div className="grid sm:grid-cols-2 gap-4">
        {SOUNDSCAPES.map((s) => {
          const Icon = SOUND_ICONS[s.id] ?? Star
          return (
            <Link key={s.id} to={`/app/session/${s.id}`} className="sound-tile block text-center">
              <div className="motif">
                <Icon size={28} />
              </div>
              <h3 className="font-semibold">{s.name}</h3>
              <p className="text-sm text-mist">{s.tagline}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
