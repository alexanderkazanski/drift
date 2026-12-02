import { Link } from 'react-router-dom'
import { Moon, Timer, WifiOff, MoonStar, CloudMoon, PlayCircle } from 'lucide-react'
import { SOUNDSCAPES } from '../lib/sounds'
import { SOUND_ICONS } from '../lib/icons'
import { sceneById } from '../lib/scenes'
import { SceneCanvas } from '../components/SceneCanvas'

export function Landing() {
  return (
    <div>
      {/* ---- hero ---- */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <SceneCanvas scene={sceneById('night')} />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <header className="relative max-w-5xl mx-auto px-5 py-5 flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold text-white">
            <Moon size={20} className="text-drift" />
            <span className="display text-lg">Drift</span>
          </span>
          <Link to="/app" className="text-sm font-medium text-white/80 hover:text-white">
            Open app →
          </Link>
        </header>
        <div className="relative max-w-5xl mx-auto px-5 pt-20 pb-28 text-center">
          <p className="eyebrow mb-4">Sleep soundscapes</p>
          <h1 className="display text-4xl sm:text-6xl text-white leading-tight mb-5">
            Fall asleep to sound
            <br />
            that knows when to stop.
          </h1>
          <p className="text-white/70 max-w-xl mx-auto mb-8 text-lg">
            Rain, ocean, night forest — generated live, never looped. Set a timer and Drift
            fades to silence while you fade to sleep.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/app" className="btn-primary">Start tonight — free</Link>
            <Link to="/auth" className="btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}>
              Sign in
            </Link>
          </div>
          <p className="text-white/40 text-xs mt-4">No account needed · works offline · <Link to="/pricing" className="underline underline-offset-2">Pro optional</Link></p>
        </div>
      </section>

      {/* ---- soundscapes ---- */}
      <section className="max-w-5xl mx-auto px-5 py-16">
        <p className="eyebrow mb-2">The sounds</p>
        <h2 className="display text-3xl mb-8">Six nights, six worlds</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {SOUNDSCAPES.map((s) => {
            const Icon = SOUND_ICONS[s.id] ?? Moon
            return (
              <div key={s.id} className="sound-tile text-center">
                <div className="motif">
                  <Icon size={26} />
                </div>
                <h3 className="font-semibold mb-1">{s.name}</h3>
                <p className="text-sm text-mist">{s.tagline}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ---- how it works ---- */}
      <section className="max-w-5xl mx-auto px-5 pb-16">
        <p className="eyebrow mb-2">How it works</p>
        <h2 className="display text-3xl mb-8">Three taps to lights-out</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { n: '1', t: 'Pick a sound', d: 'Six soundscapes generated in real time — every night sounds a little different, like the real thing.' },
            { n: '2', t: 'Set the timer', d: '15 minutes to all night. When time runs out, the sound fades over a full minute — no jarring cutoff.' },
            { n: '3', t: 'Rate your morning', d: 'A one-tap check-in builds your sleep picture, and the coach learns what actually works for you.' },
          ].map((s) => (
            <div key={s.n} className="card p-6">
              <span className="display text-3xl text-drift">{s.n}</span>
              <h3 className="font-semibold mt-2 mb-1">{s.t}</h3>
              <p className="text-sm text-mist leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---- features ---- */}
      <section className="max-w-5xl mx-auto px-5 pb-16">
        <div className="card p-8 grid sm:grid-cols-2 gap-6">
          {[
            { icon: WifiOff, t: 'No streams, no files', d: 'Every sound is synthesized on your device — nothing downloads, nothing buffers, works with wifi off.' },
            { icon: Timer, t: 'A real fade-out', d: 'Most apps cut audio dead. Drift ramps to silence over 60 seconds so the silence never wakes you.' },
            { icon: MoonStar, t: 'Sleep log built in', d: 'Nights are logged automatically. One morning tap rates your sleep and feeds the coach.' },
            { icon: CloudMoon, t: 'Syncs if you want it', d: 'Sign in once and nights follow you across devices. Or stay a guest — everything still works.' },
          ].map(({ icon: FIcon, t, d }) => (
            <div key={t} className="flex gap-4">
              <FIcon size={22} className="text-drift shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold mb-1">{t}</h3>
                <p className="text-sm text-mist leading-relaxed">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---- final cta ---- */}
      <section className="max-w-5xl mx-auto px-5 pb-20 text-center">
        <h2 className="display text-3xl mb-4">Tonight could be the easy one.</h2>
        <Link to="/app" className="btn-primary inline-flex">
          <PlayCircle size={17} /> Open Drift
        </Link>
        <p className="text-mist text-xs mt-4">From the makers of Stillpoint — breathing, and now sleep.</p>
      </section>
    </div>
  )
}
