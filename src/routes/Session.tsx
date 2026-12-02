import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Play, Square, Volume2 } from 'lucide-react'
import { soundscapeById, TIMER_OPTIONS, FADE_SECONDS, SleepEngine } from '../lib/sounds'
import { SOUND_ICONS } from '../lib/icons'
import { scenes, sceneById } from '../lib/scenes'
import { SceneCanvas } from '../components/SceneCanvas'
import { saveSession, loadSessions } from '../lib/sessions'
import { loadLogs } from '../lib/logs'
import { coachSession, type Coaching } from '../lib/coaching'
import { streakNights, sessionsThisWeek, averageQuality } from '../lib/stats'
import { usePro } from '../lib/pro'

type Stage = 'setup' | 'playing' | 'done'

const TIMER_KEY = 'drift-timer'
const SCENE_KEY = 'drift-scene'
const VOL_KEY = 'drift-volume'

function readNum(key: string, fallback: number): number {
  const v = Number(localStorage.getItem(key))
  return Number.isFinite(v) && v > 0 ? v : fallback
}

function fmtClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`
}

export function Session() {
  const { id } = useParams()
  const sound = soundscapeById(id ?? '')
  const Icon = SOUND_ICONS[sound.id] ?? Volume2

  const navigate = useNavigate()
  const { isPro } = usePro()
  const [stage, setStage] = useState<Stage>('setup')
  const [targetSeconds, setTargetSeconds] = useState(() => readNum(TIMER_KEY, 30 * 60))
  const [sceneId, setSceneId] = useState(() => localStorage.getItem(SCENE_KEY) ?? sound.sceneId)
  const [volume, setVolume] = useState(() => readNum(VOL_KEY, 0.7))
  const [remaining, setRemaining] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [fading, setFading] = useState(false)
  const [coaching, setCoaching] = useState<Coaching | null>(null)

  const engine = useRef(new SleepEngine())
  const startedAt = useRef(0)
  const endsAt = useRef(0)
  const engineFadeDone = useRef(false)

  useEffect(() => {
    const eng = engine.current
    return () => eng.stopNow()
  }, [])

  useEffect(() => {
    if (stage !== 'playing') return
    const t = window.setInterval(() => {
      const left = (endsAt.current - Date.now()) / 1000
      setRemaining(left)
      setElapsed((Date.now() - startedAt.current) / 1000)
      if (left <= FADE_SECONDS && !engineFadeDone.current) {
        engineFadeDone.current = true
        setFading(true)
        engine.current.fadeOutAndStop(FADE_SECONDS)
      }
      if (left <= 0) void finish(true)
    }, 500)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  function start() {
    localStorage.setItem(TIMER_KEY, String(targetSeconds))
    localStorage.setItem(SCENE_KEY, sceneId)
    localStorage.setItem(VOL_KEY, String(volume))
    engineFadeDone.current = false
    setFading(false)
    startedAt.current = Date.now()
    endsAt.current = startedAt.current + targetSeconds * 1000
    engine.current.start(sound.id, volume)
    setRemaining(targetSeconds)
    setElapsed(0)
    setStage('playing')
  }

  async function finish(completed: boolean) {
    const played = Math.min(Math.round((Date.now() - startedAt.current) / 1000), targetSeconds)
    engine.current.stopNow()
    setStage('done')
    const session = {
      id: crypto.randomUUID(),
      soundscapeId: sound.id,
      seconds: played,
      targetSeconds,
      completed,
      createdAt: new Date().toISOString(),
    }
    void saveSession(session)
    const [sessions, logs] = await Promise.all([loadSessions(), loadLogs()])
    setCoaching(
      coachSession(sound, {
        minutes: Math.round(played / 60),
        targetMinutes: Math.round(targetSeconds / 60),
        completed,
        startedHour: new Date(startedAt.current).getHours(),
        streak: streakNights(sessions),
        weeklyNights: sessionsThisWeek(sessions),
        recentQuality: averageQuality(logs.slice(0, 5)),
      }),
    )
  }

  const scene = useMemo(() => sceneById(sceneId), [sceneId])

  // ---------- setup ----------
  if (stage === 'setup') {
    return (
      <div className="pt-2">
        <Link to="/app" className="inline-flex items-center gap-1 text-sm text-mist mb-6">
          <ArrowLeft size={16} /> All sounds
        </Link>
        <p className="eyebrow mb-1">{sound.tagline}</p>
        <h1 className="display text-3xl mb-3">{sound.name}</h1>
        <p className="text-mist mb-6 max-w-lg">{sound.description}</p>

        <div className="card p-5 mb-4">
          <h2 className="font-semibold text-sm mb-3">Sleep timer</h2>
          <p className="text-xs text-mist mb-3">
            When time runs out the sound fades to silence over {FADE_SECONDS} seconds — no jarring cutoff.
          </p>
          <div className="flex flex-wrap gap-2">
            {TIMER_OPTIONS.map((t) => (
              <button
                key={t.seconds}
                className={`timer-chip ${targetSeconds === t.seconds ? 'on' : ''}`}
                onClick={() => (t.pro && !isPro ? navigate('/pricing') : setTargetSeconds(t.seconds))}
                title={t.pro && !isPro ? 'Drift Pro' : undefined}
              >
                {t.label}{t.pro && !isPro ? ' 🔒' : ''}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5 mb-4">
          <h2 className="font-semibold text-sm mb-3">Backdrop</h2>
          <div className="flex flex-wrap gap-2">
            {scenes.map((sc) => (
              <button
                key={sc.id}
                className={`scene-chip ${sceneId === sc.id ? 'on' : ''}`}
                onClick={() => setSceneId(sc.id)}
              >
                <span className="swatch" style={{ background: sc.swatch }} />
                {sc.name}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5 mb-6 flex items-center gap-4">
          <Volume2 size={18} className="text-mist shrink-0" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="volume-slider flex-1"
            aria-label="Volume"
          />
          <span className="text-sm text-mist w-10 text-right">{Math.round(volume * 100)}%</span>
        </div>

        <button className="btn-primary w-full sm:w-auto" onClick={start}>
          <Play size={17} /> Begin night
        </button>
      </div>
    )
  }

  // ---------- playing ----------
  if (stage === 'playing') {
    return (
      <div className="session-scene relative -mx-5 -mt-2 px-5 pt-16 pb-8 min-h-[calc(100vh-10rem)] flex flex-col items-center overflow-hidden rounded-2xl">
        <SceneCanvas scene={scene} />
        <div className="absolute inset-0 bg-black/45" aria-hidden="true" />

        <div className="relative flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-drift-soft grid place-items-center mb-6">
            <Icon size={30} className="text-drift" />
          </div>
          <h1 className="display text-3xl mb-2 text-white" style={{ textShadow: '0 1px 8px rgba(0,0,0,0.5)' }}>
            {sound.name}
          </h1>
          <p className="timer-face text-5xl text-white/95 mb-2">{fmtClock(remaining)}</p>
          <p className="phase-hint">
            {fading ? 'Fading to silence…' : `sound fades out over the last ${FADE_SECONDS}s`}
          </p>
        </div>

        <div className="relative flex flex-col items-center gap-4">
          <div className="flex items-center gap-3">
            <Volume2 size={16} className="text-white/70" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => {
                const v = Number(e.target.value)
                setVolume(v)
                engine.current.setVolume(v)
              }}
              className="volume-slider"
              aria-label="Volume"
            />
          </div>
          <button className="btn-ghost" onClick={() => void finish(false)}>
            <Square size={15} /> End night
          </button>
          <p className="text-xs text-white/40">{fmtClock(elapsed)} elapsed</p>
        </div>
      </div>
    )
  }

  // ---------- done ----------
  return (
    <div className="pt-10 max-w-md mx-auto text-center">
      <div className="w-16 h-16 rounded-full bg-drift-soft grid place-items-center mx-auto mb-5">
        <Icon size={28} className="text-drift" />
      </div>
      <h1 className="display text-2xl mb-2">{coaching?.headline ?? 'Night logged'}</h1>
      <p className="text-sm text-mist mb-6">
        {fmtClock(elapsed)} of {sound.name} played.
      </p>
      {coaching && (
        <div className="card p-5 text-left mb-6">
          <p className="eyebrow mb-2">Coach notes</p>
          <ul className="space-y-2">
            {coaching.lines.map((l, i) => (
              <li key={i} className="text-sm text-mist leading-relaxed">
                {l}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex gap-3 justify-center">
        <Link to="/app" className="btn-primary">Back to sounds</Link>
        <Link to="/app/history" className="btn-ghost">See nights</Link>
      </div>
    </div>
  )
}
